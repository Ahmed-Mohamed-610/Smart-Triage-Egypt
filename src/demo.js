// The only data in this edition is a closed catalogue of fictional UI examples.
// These are display states, not classifications and not clinical records.
export const scenarios = Object.freeze([
  Object.freeze({ id: "DEMO-01", label: "بطاقة جديدة", heading: "العرض الأولي", description: "تصميم بطاقة لم تُعرض بعد؛ مثال بصري ثابت على تنظيم المحتوى.", status: "جديدة", tone: "gold" }),
  Object.freeze({ id: "DEMO-02", label: "بطاقة قيد العرض", heading: "واجهة العرض", description: "حالة واجهة تجريبية توضح شكل الأزرار والملخص والتنقل في التخطيط العربي.", status: "قيد العرض", tone: "burgundy" }),
  Object.freeze({ id: "DEMO-03", label: "بطاقة مكتملة", heading: "اكتمال المعاينة", description: "مثال بصري على حالة انتهت معاينتها، لا يشير إلى أي تقييم أو قرار.", status: "مكتملة", tone: "teal" })
]);
export const initialState = Object.freeze({ selectedId: null, view: "choose" });
export function demoReducer(state, action) {
  if (action.type === "reset") return initialState;
  if (action.type === "select" && scenarios.some(s => s.id === action.id)) {
    return { selectedId: action.id, view: "choose" };
  }
  if (action.type === "preview" && scenarios.some(s => s.id === state.selectedId)) {
    return { selectedId: state.selectedId, view: "preview" };
  }
  return state;
}
