import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runInNewContext } from 'node:vm';
import { basename } from 'node:path';

const dataSource = readFileSync(new URL('../docs/depi-dashboard/report-data.js', import.meta.url), 'utf8');
const views = JSON.parse(JSON.stringify(runInNewContext(dataSource + '\nREPORT_VIEWS', {}, {timeout: 100})));
const byId = new Map(views.map(view => [view.id, view]));
const checks = {
  denominators: ['Audit denominators and filters before comparing percentages.', 'راجع المقامات والفلاتر قبل مقارنة النسب.'],
  definitions: ['Verify metric definitions against the original report.', 'راجع تعريفات المؤشرات مع التقرير الأصلي.'],
  timestamps: ['Verify timestamps and waiting-time calculations if source data becomes available.', 'راجع التوقيتات وحساب أوقات الانتظار لو البيانات الأصلية بقت متاحة.'],
  rounding: ['Reconcile rounded display values with exact source totals.', 'طابق القيم المقربة مع الإجماليات الأصلية.'],
  completeness: ['Check missing values and duplicates using an authorized dataset.', 'راجع القيم الناقصة والتكرار باستخدام بيانات مصرح بيها.'],
};
const schema = {
  type: 'object',
  properties: {
    metrics: {type: 'array', items: {type: 'integer', enum: [0,1,2,3,4]}, minItems: 3, maxItems: 3},
    checks: {type: 'array', items: {type: 'string', enum: Object.keys(checks)}, minItems: 2, maxItems: 2}
  },
  required: ['metrics','checks']
};
const validSelection = result => result && Object.keys(result).length === 2 &&
  Array.isArray(result.metrics) && result.metrics.length === 3 && new Set(result.metrics).size === 3 &&
  result.metrics.every(i => Number.isInteger(i) && i >= 0 && i < 5) &&
  Array.isArray(result.checks) && result.checks.length === 2 && new Set(result.checks).size === 2 &&
  result.checks.every(i => Object.hasOwn(checks, i));

export async function selectInsights(view, {key, model = 'gemini-helium', fetcher = fetch}) {
  if (!key) throw new Error('not-configured');
  if (!/^gemini-[a-z0-9.-]{2,80}$/.test(model)) throw new Error('invalid-model');
  const input = [
    'You are selecting report-reading highlights for an educational dashboard. Choose three distinct metric indexes in the order most useful for understanding this aggregate page, and two distinct data-quality check IDs.',
    'The source is rounded screenshot transcriptions from constructed educational data, not validated patient records. Do not provide clinical advice, diagnoses, triage decisions, referral guidance, causal claims, or new figures. Return only the requested JSON selection.',
    JSON.stringify({view: view.name[0], metrics: view.metrics.map((m,i) => ({index:i,label:m[0],value:m[2]})), note: view.note[0], checks: Object.entries(checks).map(([id,v])=>({id,description:v[0]}))})
  ].join('\n');
  const response = await fetcher('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method:'POST', redirect:'error', signal:AbortSignal.timeout(20000),
    headers:{'Content-Type':'application/json','x-goog-api-key':key,'Api-Revision':'2026-05-20'},
    body:JSON.stringify({model,input,store:false,generation_config:{max_output_tokens:512,thinking_level:'minimal'},
      response_format:{type:'text',mime_type:'application/json',schema}})
  });
  if (!response.ok) throw new Error('provider-unavailable');
  const payload = await response.json();
  if (payload.status !== 'completed' || !Array.isArray(payload.steps)) throw new Error('invalid-model-response');
  const output = payload.steps.filter(s=>s.type==='model_output').at(-1);
  const text = output?.content?.filter(v=>v.type==='text').map(v=>v.text).join('');
  if (!text || text.length > 2048) throw new Error('invalid-model-response');
  const parsed = JSON.parse(text);
  if (!validSelection(parsed)) throw new Error('invalid-model-response');
  return parsed;
}

const files = new Map([
  ['/', ['public/index.html','text/html; charset=utf-8']],
  ['/app.js',['public/app.js','text/javascript; charset=utf-8']],
  ['/style.css',['public/style.css','text/css; charset=utf-8']],
  ['/dashboard/',['../docs/depi-dashboard/index.html','text/html; charset=utf-8']],
  ['/dashboard/style.css',['../docs/depi-dashboard/style.css','text/css; charset=utf-8']],
  ['/dashboard/app.js',['../docs/depi-dashboard/app.js','text/javascript; charset=utf-8']],
  ['/dashboard/report-data.js',['../docs/depi-dashboard/report-data.js','text/javascript; charset=utf-8']],
  ...views.map(v=>['/dashboard/'+basename(v.image),['../docs/depi-dashboard/'+basename(v.image),'image/jpeg']])
]);
const preview = view => ({metrics:[0,1,2],checks:['definitions','denominators']});
const outputFor = (view, selection, mode, model) => ({
  mode, model: mode==='gemini' ? model : null, view: view.id,
  highlights:selection.metrics.map(i=>({label:view.metrics[i].slice(0,2),value:view.metrics[i][2]})),
  checks:selection.checks.map(id=>checks[id]), limitation:view.note
});
const security = {
  'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
  'Permissions-Policy':'camera=(), microphone=(), geolocation=()','Cache-Control':'no-store'
};

export function createInsightsServer({key = '', model = 'gemini-helium', fetcher = fetch, maxCalls = 10} = {}) {
  const cache = new Map(), pending = new Map();
  let calls = 0;
  return createServer({requestTimeout: 25000, headersTimeout: 5000, maxHeaderSize:8192}, async (req,res)=>{
    const send = (status, value, type='application/json; charset=utf-8') => {
      res.writeHead(status,{...security,'Content-Type':type});
      res.end(type.startsWith('application/json') ? JSON.stringify(value) : value);
    };
    try {
      // Local-only server: do not trust forwarded hosts or permit DNS rebinding.
      const host = req.headers.host;
      if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host || '')) return send(403,{error:'Forbidden host'});
      const path = new URL(req.url,'http://'+host).pathname;
      if (req.method==='GET' && path==='/api/status') return send(200,{configured:!!key,model:key?model:null,views:views.map(v=>({id:v.id,name:v.name,metrics:v.metrics,note:v.note}))});
      if (req.method==='POST' && path==='/api/insights') {
        if (req.headers.origin !== 'http://'+host || req.headers['sec-fetch-site']==='cross-site') return send(403,{error:'Origin not allowed'});
        if (!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')) return send(415,{error:'JSON required'});
        let body='';
        for await (const chunk of req) {
          body+=chunk.toString();
          if (Buffer.byteLength(body)>256) return send(413,{error:'Request too large'});
        }
        let payload;
        try {payload=JSON.parse(body)} catch {return send(400,{error:'Invalid request'})}
        if (!payload || Object.keys(payload).length!==1 || !byId.has(payload.view)) return send(400,{error:'Select a known report view'});
        const view=byId.get(payload.view);
        if (!key) return send(200,outputFor(view,preview(view),'preview',model));
        if (cache.has(view.id)) return send(200,cache.get(view.id));
        if (!pending.has(view.id)) {
          if (calls>=maxCalls || pending.size>=2) return send(429,{error:'Local request budget reached. Try a cached view or restart after checking your quota.'});
          calls++;
          pending.set(view.id,selectInsights(view,{key,model,fetcher}).then(selection=>{
            const result=outputFor(view,selection,'gemini',model);cache.set(view.id,result);return result;
          }).finally(()=>pending.delete(view.id)));
        }
        try {return send(200,await pending.get(view.id))} catch {return send(503,{error:'Gemini unavailable or returned an invalid response. Check API access and quota.'})}
      }
      if (req.method!=='GET') return send(405,{error:'Method not allowed'});
      const file=files.get(path);
      if (!file) return send(404,{error:'Not found'});
      return send(200,readFileSync(new URL(file[0],import.meta.url)),file[1]);
    } catch {return send(500,{error:'Local server error'})}
  });
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const port=Number(process.env.PORT||8787);
  if (!Number.isInteger(port)||port<1||port>65535) throw new Error('Invalid port');
  createInsightsServer({key:process.env.GEMINI_API_KEY,model:process.env.GEMINI_MODEL||'gemini-helium'}).listen(port,'127.0.0.1',()=>{
    console.log('Smart Triage AI Insights: http://127.0.0.1:'+port+' (local only)');
  });
}
