// 최근 24시간 웹훅 로그 요약 (아이디는 가림)
const { execSync } = require("child_process");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
initializeApp({ projectId: "insta---dm" });
const run = (f) => {
  try {
    const out = execSync(`gcloud logging read '${f}' --freshness=2d --limit=400 --format=json --project=insta---dm 2>&1`, { maxBuffer: 1 << 28 }).toString().trim();
    try { return JSON.parse(out || "[]"); } catch { console.log("gcloud 출력:", out.slice(0, 500)); return []; }
  } catch (e) { console.log("gcloud 실패:", String(e.stdout || e.message).slice(0, 500)); return []; }
};
(async () => {
  const req = run('resource.type="cloud_run_revision" AND resource.labels.service_name="igwebhook" AND httpRequest.requestMethod="POST"');
  const byHour = {};
  req.forEach((l) => { const h = l.timestamp.slice(0, 13); const k = h + " " + l.httpRequest.status; byHour[k] = (byHour[k] || 0) + 1; });
  console.log("웹훅 POST (UTC시각 상태:개수)", JSON.stringify(byHour));
  const warn = run('resource.labels.service_name="igwebhook" AND severity>=WARNING');
  const t = {};
  warn.forEach((l) => { const k = (l.jsonPayload?.message || l.textPayload || "").slice(0, 80) + " | " + String(l.jsonPayload?.error?.message || l.jsonPayload?.error || "").slice(0, 100); t[k] = (t[k] || 0) + 1; });
  console.log("경고/오류", JSON.stringify(t, null, 1));
  const all = run('resource.labels.service_name="igwebhook" AND jsonPayload.message:* AND timestamp>="2026-12-01T12:00:00Z"');
  all.reverse().forEach((l) => { const j = l.jsonPayload || {}; console.log(l.timestamp.slice(5, 19), j.message, j.mediaId ? String(j.mediaId).slice(-5) : "", j.username ? String(j.username).slice(0, 3) + "***" : "", j.object || "", j.entries || "", j.text ? String(j.text).slice(0, 10) : "", j.field || "", j.error ? String(j.error).slice(0, 80) : ""); });
  const posts = (await getFirestore().collection("posts").orderBy("updatedAt", "desc").limit(3).get()).docs.map((d) => ({ id: d.id.slice(-5), on: d.get("enabled"), conf: d.get("configured"), kw: d.get("keywords"), score: !!d.get("scoreId"), custom: d.get("customMsg"), up: d.get("updatedAt")?.toDate() }));
  console.log("최근 설정 게시물", JSON.stringify(posts));
})();
