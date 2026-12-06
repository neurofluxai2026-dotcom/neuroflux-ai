export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return Response.json({ status: "online" });
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        if (!env.AI) {
          return Response.json(
            { error: "AI binding is not connected yet." },
            { status: 503 }
          );
        }

        const body = await request.json();
        const message = String(body.message || body.prompt || "").trim();

        if (!message) {
          return Response.json(
            { error: "Please enter a message." },
            { status: 400 }
          );
        }

        const result = await env.AI.run(
          "@cf/meta/llama-3.1-8b-instruct",
          {
            messages: [
              {
                role: "system",
                content: "You are NEUROFLUX AI, a helpful and intelligent assistant."
              },
              { role: "user", content: message }
            ]
          }
        );

        return Response.json({
          response: result.response || JSON.stringify(result)
        });
      } catch (error) {
        return Response.json(
          { error: "AI request failed. Please try again." },
          { status: 500 }
        );
      }
    }

    return new Response("NEUROFLUX AI backend is running.");
  }
};
