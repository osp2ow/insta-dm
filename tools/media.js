// 최근 게시물들의 정보·댓글·서버 처리 상태 (아이디는 가림)
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
initializeApp({ projectId: "insta---dm" });
const db = getFirestore();
const G = "https://graph.instagram.com/v24.0";
(async () => {
  const token = (await db.doc("system/token").get()).get("value");
  const list = await (await fetch(`${G}/me/media?fields=id,caption,timestamp,media_product_type,comments_count&limit=12&access_token=${token}`)).json();
  for (const m of list.data || []) {
    const p = await db.doc(`posts/${m.id}`).get();
    const cfg = p.exists ? { conf: p.get("configured"), on: p.get("enabled"), kw: p.get("keywords"), score: p.get("scoreId") ? "있음" : "없음" } : "설정없음";
    console.log(`\n## ${m.timestamp} ${m.id.slice(-5)} ${m.media_product_type} 댓글${m.comments_count} ${JSON.stringify((m.caption || "").slice(0, 30))} ${JSON.stringify(cfg)}`);
    const c = await (await fetch(`${G}/${m.id}/comments?fields=text,timestamp,username&limit=20&access_token=${token}`)).json();
    for (const x of (c.data || []).slice(0, 8)) {
      const s = await db.doc(`comments/${x.id}`).get();
      console.log("  ", x.timestamp.slice(5, 16), String(x.username).slice(0, 3) + "***", JSON.stringify((x.text || "").slice(0, 20)), "→", s.exists ? `${s.get("action")}${s.get("viaPoll") ? " (줍기)" : " (웹훅)"}` : "기록없음");
    }
  }
})();
