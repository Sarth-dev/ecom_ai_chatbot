import { ChatHistoryItem, ChatSender } from "../services/llm.service";
import { Router } from "express";
import { prisma } from "../db/prisma";
import { generateReply } from "../services/llm.service";

const router = Router();

// /chat/msg
router.post("/message", async (req, res) => {
  try {
    const { message, sessionId } = req.body;

    //  Validation
    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Message must be a non-empty string",
      });
    }

    const text = message.trim().slice(0, 1000); 

    //  Create or reuse conversation
    let conversationId = sessionId;

    if (!conversationId) {
      const conversation = await prisma.conversation.create({
        data: {},
      });
      conversationId = conversation.id;
    }

    //  Save user message
    await prisma.message.create({
      data: {
        conversationId,
        sender: "user",
        text,
      },
    });

    //  Fetch conversation history
    const rawHistory = await prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: "asc" },
      select: {
        sender: true,
        text: true,
      },
    });

   const history: ChatHistoryItem[] = rawHistory.map(
  (msg: { sender: string; text: string }) => ({
    sender: msg.sender === "user" ? "user" : "ai",
    text: msg.text,
  })
);


    // Generate AI reply
    const reply = await generateReply(history, text);

    // Save AI reply
    await prisma.message.create({
      data: {
        conversationId,
        sender: "ai",
        text: reply,
      },
    });

    return res.json({
      reply,
      sessionId: conversationId,
    });
  } catch (error) {
    console.error("Chat API Error:", error);
    return res.status(500).json({
      error: "Something went wrong. Please try again later.",
    });
  }
});

export default router;
