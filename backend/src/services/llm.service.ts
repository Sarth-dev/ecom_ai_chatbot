import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat";

export type ChatSender = "user" | "ai";

export interface ChatHistoryItem {
  sender: ChatSender;
  text: string;
}

/**
 * Groq client (OpenAI-compatible)
 */
const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY!,
  baseURL: "https://api.groq.com/openai/v1",
});

function mapToChatMessage(
  sender: ChatSender,
  text: string
): ChatCompletionMessageParam {
  if (sender === "user") {
    return { role: "user", content: text };
  }
  return { role: "assistant", content: text };
}

export async function generateReply(
  history: ChatHistoryItem[],
  userMessage: string
): Promise<string> {
  try {
    const messages: ChatCompletionMessageParam[] = [
      {
        role: "system",
        content:
          "You are a helpful customer support agent for a small e-commerce store. Answer clearly and concisely.",
      },
      {
        role: "system",
        content: `
Store Policies:
- Shipping: Worldwide, ships within 2 business days
- Returns: 30-day hassle-free returns
- Support Hours: Mon–Fri, 9am–6pm IST
If you are unsure, say so politely.
        `,
      },
      ...history.map((msg) => mapToChatMessage(msg.sender, msg.text)),
      {
        role: "user",
        content: userMessage,
      },
    ];

    const completion = await client.chat.completions.create({
      model: "llama-3.1-8b-instant", //  Groq model
      messages,
      max_tokens: 200,
      temperature: 0.3,
    });

    return (
      completion.choices[0]?.message?.content ??
      "Sorry, I couldn’t generate a response."
    );
  } catch (error) {
    console.error("Groq LLM error:", error);
    return "Sorry, I'm having trouble responding right now. Please try again.";
  }
}
