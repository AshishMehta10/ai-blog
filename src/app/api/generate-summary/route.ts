import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: Request) {
  try {
    const { content } = await req.json();

    if (!content) {
      return Response.json({ error: "Content required" }, { status: 400 });
    }

    const apiKey = process.env.GOOGLE_API_KEY;

    console.log("API KEY EXISTS:", !!apiKey); // 🔥 debug

    if (!apiKey) {
      return Response.json({ error: "Missing API Key" }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
    });

    const result = await model.generateContent(
      `Summarize this blog in 150-200 words:\n\n${content}`
    );

    const response = await result.response;
    const text = response.text();

    return Response.json({ summary: text });

  } catch (error: any) {
    console.error("AI ERROR FULL:", error);

    return Response.json(
      { error: error.message || "AI failed" },
      { status: 500 }
    );
  }
}