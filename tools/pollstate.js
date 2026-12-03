const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
initializeApp({ projectId: "insta---dm" });
(async () => {
  const d = (await getFirestore().doc("system/poll").get()).data() || {};
  delete d.key;
  for (const k of ["lastAt", "lastOkAt", "lastErrorAt"]) if (d[k]) d[k] = new Date(d[k]).toISOString() + ` (${Math.round((Date.now() - d[k]) / 60000)}분 전)`;
  console.log("POLLSTATE", JSON.stringify(d));
  const cs = (await getFirestore().collection("comments").where("viaPoll", "==", true).get()).docs.map((x) => x.data()).filter((c) => c.createdAt.toMillis() > Date.now() - 3600e3);
  cs.forEach((c) => console.log("PICKED", String(c.username).slice(0, 3) + "***", JSON.stringify(c.text), c.action, String(c.mediaId).slice(-5)));
})();
