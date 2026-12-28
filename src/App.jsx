import { useReducer } from "react";
import { scenarios, initialState, demoReducer } from "./demo.js";
import "./App.css";

function Mark() {
  return <svg aria-hidden="true" viewBox="0 0 40 40" fill="none"><rect x="3" y="3" width="34" height="34" rx="10" stroke="currentColor" strokeWidth="1.7"/><path d="M10 13h20M10 20h12M10 27h20" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><circle cx="28" cy="20" r="3.2" fill="currentColor"/></svg>;
}
function Pattern() {
  return <svg aria-hidden="true" className="pattern" viewBox="0 0 400 250" fill="none"><path d="M-40 150 40 70 120 150 200 70 280 150 360 70 440 150M-40 190 40 110 120 190 200 110 280 190 360 110 440 190" stroke="currentColor" strokeWidth="1.2"/><circle cx="200" cy="125" r="110" stroke="currentColor"/><circle cx="200" cy="125" r="80" stroke="currentColor"/></svg>;
}
function Preview({ scenario }) {
  return (
    <article className={"preview " + scenario.tone} role="status" aria-live="polite" data-testid="preview">
      <div className="preview-top">
        <div className="preview-icon"><Mark /></div>
        <div><span className="eyebrow">واجهة خيالية · ثابتة</span><h3>{scenario.heading}</h3></div>
        <span className="preview-badge">{scenario.status}</span>
      </div>
      <div className="preview-body">
        <p>{scenario.description}</p>
        <dl><div><dt>معرّف العرض</dt><dd dir="ltr">{scenario.id}</dd></div><div><dt>نوع المثال</dt><dd>حالة عرض فقط</dd></div></dl>
        <div className="neutral-note">لا تتضمن البطاقة بيانات شخصية أو تحليلًا أو قرارًا؛ إنها مثال على عناصر التصميم.</div>
      </div>
    </article>
  );
}
export default function App() {
  const [state, dispatch] = useReducer(demoReducer, initialState);
  const scenario = scenarios.find(s => s.id === state.selectedId);
  return <div className="site" dir="rtl">
    <header className="nav"><a className="brand" href="#top"><Mark/><span>Smart Triage <b>Egypt</b><small>تصميم واجهة عربية</small></span></a>
      <nav aria-label="التنقل"><a href="#demo">معرض الواجهات</a><a href="#about">عن النموذج</a></nav><span className="offline">عرض محلي</span>
    </header>
    <main id="top">
      <section className="hero">
        <div className="hero-text"><span className="kicker"><span/> مشروع تعليمي · نموذج غير سريري</span><h1>تصميم عربي<br/><em>بتفاصيل مدروسة.</em></h1><p>تجربة واجهة تفاعلية تُظهر التنقل، تنسيق البطاقات، وحالات العرض المختلفة ضمن هوية بصرية مصرية.</p><a className="primary" href="#demo">استكشف المعرض <span aria-hidden="true">←</span></a></div>
        <div className="hero-art"><Pattern/><div className="art-card"><Mark/><span>RTL</span><strong>معرض التصميم</strong><div className="art-lines"><i/><i/><i/></div><small>FIXED SAMPLES · OFFLINE</small></div></div>
      </section>
      <aside className="notice" role="note"><span aria-hidden="true">ⓘ</span><div><strong>نموذج تصميم غير طبي</strong><p>هذا العرض لا يقدم تشخيصًا أو فرزًا أو أي إرشاد طبي، ولا يستخدم بيانات حقيقية. لا تدخل معلومات شخصية أو صحية.</p></div></aside>
      <section className="section" id="demo"><div className="section-head"><div><span className="eyebrow">01 / COMPONENT EXPLORER</span><h2>اختر مثالًا بصريًا خياليًا</h2><p>اختر إحدى البطاقات الثابتة ثم اعرض شكلها. لا توجد حسابات أو مدخلات حرة أو اتصال خارجي.</p></div><span className="section-label">واجهة فقط</span></div>
        <div className="workflow"><div className="controls"><fieldset><legend>حالات العرض</legend><div className="choices">{scenarios.map(s => <button type="button" key={s.id} aria-pressed={state.selectedId===s.id} className={"choice "+(state.selectedId===s.id?"selected":"")} onClick={()=>dispatch({type:"select",id:s.id})} data-testid={s.id}><span className={"dot "+s.tone}/><span><strong>{s.label}</strong><small dir="ltr">{s.id}</small></span><span className="radio" aria-hidden="true"/></button>)}</div></fieldset>
        <div className="actions"><button type="button" className="primary" data-testid="show-preview" disabled={!scenario} onClick={()=>dispatch({type:"preview"})}>معاينة البطاقة <span aria-hidden="true">←</span></button><button className="secondary" type="button" onClick={()=>dispatch({type:"reset"})}>إعادة الضبط</button></div></div>
        <div className="output">{state.view==="preview" && scenario ? <Preview scenario={scenario} />: <div className="empty" data-testid="empty"><Mark/><h3>جاهز للمعاينة</h3><p>ستظهر هنا بطاقة تصميم ثابتة عند اختيار المثال.</p></div>}</div></div>
      </section>
      <section className="section about" id="about"><div className="section-head"><div><span className="eyebrow">02 / PROJECT NOTES</span><h2>ما الذي يعرضه النموذج؟</h2><p>دراسة تصميمية للواجهة العربية، وليست خدمة صحية.</p></div></div><div className="features">
        <article><span>01</span><h3>اتجاه RTL</h3><p>تخطيط عربي متجاوب وأزرار واضحة تعمل بلوحة المفاتيح.</p></article>
        <article><span>02</span><h3>أمثلة ثابتة</h3><p>ثلاث حالات واجهة خيالية يمكن معاينتها وإعادة ضبطها.</p></article>
        <article><span>03</span><h3>عمل محلي</h3><p>لا طلبات API، ولا حسابات، ولا جمع بيانات أو تخزينها.</p></article>
      </div></section>
    </main>
    <footer>Smart Triage Egypt · معرض تصميم واجهة غير سريري <span dir="ltr">React / Vite</span></footer>
  </div>;
}
