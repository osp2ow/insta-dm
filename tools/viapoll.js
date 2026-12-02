// 웹훅이 빠뜨려서 "댓글 줍기"로 처리된 댓글 목록 (아이디는 가림)
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
initializeApp({ projectId: "insta---dm" });
(async () => {
  const db = getFirestore();
  const cs = (await db.collection("comments").where("viaPoll", "==", true).get()).docs.map((d) => d.data());
  for (const c of cs) console.log(c.createdAt?.toDate().toISOString(), String(c.username).slice(0, 3) + "***", JSON.stringify(c.text), c.action, "게시물", String(c.mediaId).slice(-5));
  // 최근 7일 게시물별 웹훅 처리 댓글 수
  const since = Date.now() - 7 * 864e5;
  const all = (await db.collection("comments").orderBy("createdAt", "desc").limit(800).get()).docs.map((d) => d.data()).filter((c) => c.createdAt?.toMillis() > since);
  const by = {};
  all.forEach((c) => { const k = String(c.mediaId).slice(-5); by[k] = by[k] || { webhook: 0, poll: 0 }; by[k][c.viaPoll ? "poll" : "webhook"]++; });
  console.log("최근 7일 게시물별", JSON.stringify(by));
})();
