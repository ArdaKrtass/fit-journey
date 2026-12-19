import webpush from "web-push";
import { getStore } from "@netlify/blobs";
export default async () => {
  const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Belgrade", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
  const h = +p.find(x => x.type === "hour").value, m = +p.find(x => x.type === "minute").value;
  let msg;
  if (h === 10 && m >= 30 && m < 45) msg = { t: "Ara öğün zamanı 🍎", b: "Yoğurt, meyve veya 10 badem seçebilirsin." };
  else if (h === 16 && m < 15) msg = { t: "Ara öğün zamanı 🥜", b: "Ayran, meyve veya 2 ceviz uygun." };
  else return;
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:fit@example.com", process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  const store = getStore("subs"), { blobs } = await store.list();
  for (const b of blobs) {
    const sub = await store.get(b.key, { type: "json" });
    try { await webpush.sendNotification(sub, JSON.stringify(msg)); }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) await store.delete(b.key); }
  }
};
export const config = { schedule: "0,30 * * * *" };
