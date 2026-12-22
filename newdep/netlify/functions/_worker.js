export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Handle the Telegram form submission
    if (url.pathname === "/telegram-notify" && request.method === "POST") {
      try {
        const data = await request.json();
        const formattedFields = Object.entries(data)
          .map(([key, value]) => `${key}: ${value}`)
          .join("\n");

        const text = `📩 New Form Submission:\n\n${formattedFields || "No data received"}`;

        const response = await fetch(
          `https://telegram.org{env.TELEGRAM_BOT_TOKEN}/sendMessage`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: env.TELEGRAM_CHAT_ID,
              text: text,
            }),
          }
        );

        if (!response.ok) {
          return new Response("Telegram API error", { status: 500 });
        }

        return new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      } catch (err) {
        return new Response("Invalid request", { status: 400 });
      }
    }

    // Serve your static HTML pages for all other requests
    return env.ASSETS.fetch(request);
  },
};
