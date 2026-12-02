// GitHub Actions에서 5분마다 실행: 서버의 "빠진 댓글 줍기"를 호출 (열쇠는 Firestore에만 저장)
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const crypto = require("crypto");
initializeApp({ projectId: "insta---dm" });
(async () => {
  const ref = getFirestore().doc("system/poll");
  let key = (await ref.get()).get("key");
  if (!key) {
    key = crypto.randomBytes(24).toString("hex");
    await ref.set({ key, lastAt: 0 }, { merge: true });
  }
  const r = await fetch(`https://asia-northeast3-insta---dm.cloudfunctions.net/igWebhook?poll=${key}`);
  const t = await r.text();
  console.log("응답", r.status, t.slice(0, 200));
  if (!r.ok) process.exit(1);
})();
