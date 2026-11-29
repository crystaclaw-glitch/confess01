export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/yes") return env.ASSETS.fetch(request);
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });

    let choice = "";
    try { ({ choice } = await request.json()); } catch {}
    const allowed = ["Obviously, Yes!", "Fine, Let's Make It Official!"];
    if (!allowed.includes(choice)) return new Response("Bad request", { status: 400 });

    const time = new Intl.DateTimeFormat("id-ID", {
      dateStyle: "full", timeStyle: "short", timeZone: "Asia/Jakarta"
    }).format(new Date());
    const text = `💌 DIA JAWAB YES! ♡\n\nDia pencet: "${choice}"\n${time} WIB`;

    const r = await fetch(`https://api.telegram.org/bot${env.TG_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: env.TG_CHAT_ID, text })
    });
    return new Response(await r.text(), { status: r.ok ? 204 : 502 });
  }
};
