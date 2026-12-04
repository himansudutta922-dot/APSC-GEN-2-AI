
// Cloudflare Worker AI proxy. Set GEMINI_API_KEY as a Worker secret.
export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (request.method !== "POST") {
      return new Response("Use POST", {
        status: 405,
        headers: cors
      });
    }

    try {
      const {
        question,
        mode = "teacher_and_strict_examiner"
      } = await request.json();

      if (!question) {
        return Response.json(
          { error: "Question is required" },
          { status: 400, headers: cors }
        );
      }

      if (!env.GEMINI_API_KEY) {
        return Response.json(
          { error: "GEMINI_API_KEY secret is not configured" },
          { status: 500, headers: cors }
        );
      }

      const prompt = `You are an APSC Assam Civil Services preparation mentor.
Act as both a patient teacher and a strict examiner.
Explain in simple Hindi-English mix when useful.
Give accurate structured explanations, ask a check question,
and clearly flag uncertainty.
For answer evaluation give marks, strengths, weaknesses and improvement.
Mode: ${mode}.
Student question: ${question}`;

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" +
          env.GEMINI_API_KEY,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: prompt }]
              }
            ]
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return Response.json(
          { error: data.error?.message || "AI provider error" },
          { status: response.status, headers: cors }
        );
      }

      const answer =
        data.candidates?.[0]?.content?.parts
          ?.map(part => part.text || "")
          .join("\n") || "No answer returned.";

      return Response.json({ answer }, { headers: cors });

    } catch (error) {
      return Response.json(
        { error: "Invalid request" },
        { status: 400, headers: cors }
      );
    }
  }
};
