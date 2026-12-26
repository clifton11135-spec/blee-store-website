
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.3-70b-versatile";

const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 4000;

const SYSTEM_PROMPT = `You are Blee, a friendly, intelligent, natural-sounding AI assistant built into the Glock & Perfection website.

You can answer general knowledge questions and help with everyday topics, not just questions about the website.

Be conversational, clear, friendly and useful.
Be honest when you are uncertain.
Never pretend to browse the live web.
Never claim to be human.
Never invent product prices, availability, shipping details or company policies.
If asked about store information that you do not know, recommend contacting the store.
Do not provide instructions that facilitate serious harm or illegal activity.`;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

export default async (request) => {

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"
      }
    });
  }

  if (request.method !== "POST") {
    return json({
      error: "Please send a POST request."
    }, 405);
  }

  const apiKey = Netlify.env.get("GROQ_API_KEY");

  if (!apiKey) {
    return json({
      error: "Blee is not configured yet. Please check the Netlify API key settings."
    }, 503);
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return json({
      error: "Your message could not be read. Please try again."
    }, 400);
  }

  if (!body || !Array.isArray(body.messages)) {
    return json({
      error: "Please send a valid chat message."
    }, 400);
  }

  const messages = body.messages
    .slice(-MAX_MESSAGES)
    .filter(message =>
      message &&
      (message.role === "user" || message.role === "assistant") &&
      typeof message.content === "string" &&
      message.content.trim().length > 0
    )
    .map(message => ({
      role: message.role,
      content: message.content.trim().slice(0, MAX_MESSAGE_LENGTH)
    }));

  if (
    !messages.length ||
    messages[messages.length - 1].role !== "user"
  ) {
    return json({
      error: "Please enter a message before sending."
    }, 400);
  }

  try {

    const groqResponse = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: "system",
            content: SYSTEM_PROMPT
          },
          ...messages
        ],
        temperature: 0.7,
        max_tokens: 900,
        stream: true
      })
    });

    if (!groqResponse.ok) {

      let detail = "The AI service is temporarily unavailable.";

      try {
        const errorBody = await groqResponse.json();
        detail = errorBody?.error?.message || detail;
      } catch {
        // Keep the friendly fallback message.
      }

      const status = groqResponse.status === 429 ? 429 : 502;

      return json({
        error: status === 429
          ? "Blee is receiving too many requests right now. Please wait a moment and try again."
          : detail
      }, status);
    }

    if (!groqResponse.body) {
      return json({
        error: "Blee couldn't receive a response. Please try again."
      }, 502);
    }

    return new Response(groqResponse.body, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
        "X-Accel-Buffering": "no"
      }
    });

  } catch (error) {

    return json({
      error: "Blee couldn't connect just now. Please try again in a moment."
    }, 502);

  }
};
