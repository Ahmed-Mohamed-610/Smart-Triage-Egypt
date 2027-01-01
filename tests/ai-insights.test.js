import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createInsightsServer} from '../ai-insights/server.js';

async function start(t,options={}){
  const server=createInsightsServer(options);
  server.listen(0,'127.0.0.1');await once(server,'listening');
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base='http://127.0.0.1:'+server.address().port;
  const post=(payload,extra={})=>fetch(base+'/api/insights',{method:'POST',headers:{Origin:base,'Content-Type':'application/json',...extra},body:JSON.stringify(payload)});
  return {base,post};
}
const provider=(selection)=>new Response(JSON.stringify({status:'completed',steps:[{type:'model_output',content:[{type:'text',text:JSON.stringify(selection)}]}]}));

test('static UI, dashboard and no-key preview work; no credential or source-file exposure', async t=>{
  const {base,post}=await start(t,{fetcher:()=>{throw new Error('No provider call expected')}});
  const page=await fetch(base);assert.equal(page.status,200);assert.match(await page.text(),/AI Insights/);
  assert.match(page.headers.get('content-security-policy'),/connect-src 'self'/);
  assert.equal((await fetch(base+'/dashboard/')).status,200);
  assert.equal((await fetch(base+'/.env')).status,404);
  assert.equal((await fetch(base+'/server.js')).status,404);
  const status=await (await fetch(base+'/api/status')).json();
  assert.equal(status.configured,false);assert.equal(status.views.length,5);
  const result=await (await post({view:'crowding'})).json();
  assert.equal(result.mode,'preview');assert.equal(result.model,null);
  assert.deepEqual(result.highlights.map(x=>x.value),['47 min','20','30']);
});

test('actual request format, fixed report-only values, result validation and cached response',async t=>{
  let called=0;
  const fakeKey='test-only-noncredential';
  const {post}=await start(t,{key:fakeKey,fetcher:async(url,options)=>{
    called++;
    assert.equal(url,'https://generativelanguage.googleapis.com/v1beta/interactions');
    assert.equal(options.headers['x-goog-api-key'],fakeKey);
    assert.equal(options.headers['Api-Revision'],'2026-05-20');
    const body=JSON.parse(options.body);
    assert.equal(body.store,false);assert.equal(body.model,'gemini-helium');
    assert.equal(body.generation_config.max_output_tokens,512);
    assert.match(body.input,/47 min/);assert.doesNotMatch(body.input,/test-only-noncredential/);
    return provider({metrics:[3,0,4],checks:['rounding','definitions']});
  }});
  const response=await post({view:'crowding'});
  assert.equal(response.status,200);
  const result=await response.json();
  assert.equal(result.mode,'gemini');assert.deepEqual(result.highlights.map(m=>m.value),['24%','47 min','Evening']);
  assert.doesNotMatch(JSON.stringify(result),/test-only-noncredential/);
  assert.deepEqual(await (await post({view:'crowding'})).json(),result);
  assert.equal(called,1);
});

test('reject malformed requests, cross-origin calls, unknown views, extra free text and oversized body',async t=>{
  let calls=0;const {post,base}=await start(t,{key:'test-only',fetcher:()=>{calls++;throw new Error()}});
  assert.equal((await post({view:'overview'},{Origin:'https://other.example'})).status,403);
  assert.equal((await post({view:'overview',prompt:'private patient details'})).status,400);
  assert.equal((await post({view:'unknown'})).status,400);
  assert.equal((await post({view:'x'.repeat(300)})).status,413);
  assert.equal((await fetch(base+'/api/insights',{method:'POST',headers:{Origin:base,'Content-Type':'text/plain'},body:'overview'})).status,415);
  assert.equal(calls,0);
});

test('model cannot emit arbitrary text, invalid or duplicated choices, or fake source figures', async t=>{
  const {post}=await start(t,{key:'test-only',fetcher:async()=>provider({metrics:[0,0,5],checks:['invented','definitions']})});
  const response=await post({view:'overview'});assert.equal(response.status,503);
  const body=await response.json();assert.doesNotMatch(JSON.stringify(body),/invented|test-only/);
});

test('provider errors are generic; finite local request budget rejects uncached calls',async t=>{
  let called=0;
  const {post}=await start(t,{key:'test-only',maxCalls:1,fetcher:async()=>{called++;return new Response('private upstream detail',{status:429})}});
  const failed=await post({view:'overview'});
  assert.equal(failed.status,503);assert.doesNotMatch(await failed.text(),/private upstream detail/);
  assert.equal((await post({view:'crowding'})).status,429);assert.equal(called,1);
});
