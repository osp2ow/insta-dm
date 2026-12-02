// 최근 설정한 게시물의 정보와 댓글을 인스타 API로 직접 조회 (아이디는 가림)
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
initializeApp({ projectId: "insta---dm" });
const db = getFirestore();
const G = "https://graph.instagram.com/v24.0";
(async () => {
  const token = (await db.doc("system/token").get()).get("value");
  const p = (await db.collection("posts").orderBy("updatedAt", "desc").limit(1).get()).docs[0];
  const id = p.id;
  const m = await (await fetch(`${G}/${id}?fields=media_type,media_product_type,timestamp,comments_count,is_comment_enabled,owner,username,is_shared_to_feed&access_token=${token}`)).json();
  delete m.id; console.log("게시물", JSON.stringify(m));
  const c = await (await fetch(`${G}/${id}/comments?fields=text,timestamp,from,username&limit=50&access_token=${token}`)).json();
  if (c.error) console.log("댓글 조회 오류", JSON.stringify(c.error));
  for (const x of c.data || []) {
    const saved = await db.doc(`comments/${x.id}`).get();
    console.log(x.timestamp, String(x.username || x.from?.username || "?").slice(0, 3) + "***", JSON.stringify(x.text), "서버기록:", saved.exists ? saved.get("action") : "없음");
  }
  const me = await (await fetch(`${G}/me?fields=user_id,username&access_token=${token}`)).json();
  console.log("내 계정 앞 3글자", String(me.username).slice(0, 3), "게시물 소유자 일치:", m.owner?.id === me.user_id || m.owner?.id === me.id);
  const subs = await (await fetch(`${G}/me/subscribed_apps?access_token=${token}`)).json();
  console.log("구독", JSON.stringify(subs));
})();
