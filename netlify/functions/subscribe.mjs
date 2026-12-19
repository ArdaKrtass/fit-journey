import webpush from "web-push";
import { getStore } from "@netlify/blobs";
import { createHash } from "node:crypto";
export default async (req) => {
  if (req.method !== "POST") return new Response("Method", { status: 405 });
  try {
    const sub = await req.json();
    if (!sub?.endpoint) return new Response("Bad", { status: 400 });
    const id = createHash("sha256").update(sub.endpoint).digest("hex");
    await getStore("subs").setJSON(id, sub);
    webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:fit@example.com", process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
    await webpush.sendNotification(sub, JSON.stringify({ t: "FIT JOURNEY", b: "Bildirimler açıldı ✅ Ara öğün hatırlatmaları 10:30 ve 16:00'da gelecek." }));
    return new Response("ok");
  } catch (e) { return new Response("err " + (e.statusCode || e.message), { status: 500 }); }
};
