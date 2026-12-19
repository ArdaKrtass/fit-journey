export default async () => new Response(process.env.VAPID_PUBLIC_KEY || "");
