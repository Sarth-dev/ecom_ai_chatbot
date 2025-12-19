import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import chatRoutes from "./routes/chat.routes";
import { prisma } from "./db/prisma";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/chat", chatRoutes);

app.get("/health", (_, res) => {
  res.json({ status: "ok" });
});

async function prismaTest() {
  const count = await prisma.conversation.count();
  console.log("✅ Prisma connected, conversations:", count);
}

prismaTest();

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(` Backend running on http://localhost:${PORT}`);
});
