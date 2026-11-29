export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/yes") return env.ASSETS.fetch(request);
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });

    let choice = "";
    try { ({ choice } = await request.json()); } catch {}
    const allowed = ["Obviously, Yes!", "Fine, Let's Make It Official!"];
    if (!allowed.includes(choice)) return new Response("Bad request", { status: 400 });

    const token = String(env.TG_BOT_TOKEN || "").trim().replace(/^["']+|["']+$/g, "").replace(/^bot/i, "");
    if (!/^\d{8,12}:[A-Za-z0-9_-]{30,50}$/.test(token)) return new Response(`Format token salah. panjang=${token.length}, awal="${token.slice(0,3)}", akhir="${token.slice(-1)}"`, { status: 500 });
    const chat = String(env.TG_CHAT_ID || "").trim();
    if (!token) return new Response("TG_BOT_TOKEN belum terbaca di Worker", { status: 500 });
    if (!chat) return new Response("TG_CHAT_ID belum terbaca di Worker", { status: 500 });

    const time = new Intl.DateTimeFormat("id-ID", {
      dateStyle: "full", timeStyle: "short", timeZone: "Asia/Jakarta"
    }).format(new Date());
    const text = `💌 DIA JAWAB YES! ♡\n\nDia pencet: "${choice}"\n${time} WIB`;

    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text })
    });
    return new Response(r.ok ? null : await r.text(), { status: r.ok ? 204 : 502 });
  }
};
