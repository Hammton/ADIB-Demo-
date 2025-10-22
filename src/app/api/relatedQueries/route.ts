import OpenAI from "openai";
import { NextResponse } from "next/server";
import { responseSchema } from "./responseSchema";
import { systemPrompt } from "./systemPrompt";

const client = new OpenAI({
  baseURL: "https://api.thesys.dev/v1/embed",
  apiKey: process.env.THESYS_API_KEY,
});

export const POST = async (req: Request) => {
  const { message } = await req.json();

  const response = await client.chat.completions.create({
    model: "c1-latest",
    max_tokens: 1024,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: message }
    ],
    stream: false,
  });

  const firstChoice = response.choices[0];

  if (!firstChoice || !firstChoice.message?.content) {
    return NextResponse.json(
      { error: "Invalid response from model" },
      { status: 500 }
    );
  }

  let jsonToParse = firstChoice.message.content;

  // Extract JSON from the response, handling markdown and conversational text
  if (jsonToParse.includes("```json")) {
    jsonToParse = jsonToParse.split("```json")[1].split("```")[0].trim();
  } else {
    const jsonStartIndex = jsonToParse.indexOf("{");
    const jsonEndIndex = jsonToParse.lastIndexOf("}");
    if (jsonStartIndex !== -1 && jsonEndIndex !== -1) {
      jsonToParse = jsonToParse.substring(jsonStartIndex, jsonEndIndex + 1);
    }
  }

  try {
    const data = responseSchema.parse(JSON.parse(jsonToParse));
    return NextResponse.json(data);
  } catch (e) {
    console.error("Error parsing related queries response", e);
    // Return empty array instead of error to prevent UI disruption
    return NextResponse.json({ relatedQueries: [] });
  }
};
