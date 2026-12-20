// 링크 페이지에 "합격·수상 실적" 버튼 추가 (숨김 상태로, 이미 있으면 그대로)
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
initializeApp({ projectId: "insta---dm" });
(async () => {
  const ref = getFirestore().doc("linkpage/main");
  const snap = await ref.get();
  if (!snap.exists) { console.log("링크 페이지가 아직 저장 전이라 건너뜀"); return; }
  const buttons = snap.get("buttons") || [];
  if (buttons.some((b) => b.id === "awards")) { console.log("이미 있음"); return; }
  const btn = { id: "awards", label: "합격·수상 실적", sub: "주니퍼 실용음악학원 학생들", kind: "page", visible: false, images: [],
    body: "2026 입시\n· 학교 학과 합격 (김O현)\n\n2025 수상\n· 대회 이름 부문 상 (이O준)" };
  const at = buttons.findIndex((b) => b.id === "lesson");
  buttons.splice(at < 0 ? buttons.length : at, 0, btn);
  await ref.update({ buttons, updatedAt: FieldValue.serverTimestamp() });
  console.log("추가함", buttons.map((b) => b.label).join(" / "));
})();
