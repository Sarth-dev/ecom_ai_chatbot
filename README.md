# Spur – AI Live Chat Support Agent (Founding Engineer Take-Home)

## Overview

This project is a **mini AI-powered customer support chat widget** for a fictional e-commerce store.

It simulates a realistic subset of a modern customer engagement platform — AI agents that handle customer conversations across live chat and messaging interfaces. The focus is on clean architecture, real LLM integration, conversation persistence, and practical UX, rather than overengineering.

---

## What This App Does

* User opens a web page with a chat widget
* User asks a question (e.g. shipping, returns, support hours)
* Message is sent to a backend API
* Backend:

  * Persists the conversation
  * Sends context + policies to a real LLM
  * Receives an AI-generated reply
* Frontend renders the AI response in the chat UI

This mirrors how a real e-commerce support agent would behave.

---

## Features

### Chat UI (Frontend)

* Scrollable message list
* Clear distinction between **user** and **AI** messages
* Input box + send button
* Press **Enter** to send
* Auto-scroll to latest message
* Disabled send button while request is in flight
* Optional “Agent is typing…” indicator

### Backend

* Session-based conversations
* Persistent message storage
* Real LLM integration
* Graceful error handling
* Clean separation of concerns

---

## Tech Stack

### Backend

* **Node.js**
* **TypeScript**
* **Express**
* **Prisma ORM**
* **SQLite** (for simplicity)
* **Groq LLM (LLaMA 3.1 – 8B Instant)**

### Frontend

* **React**
* **Vite**
* **TypeScript + SWC**
* Lightweight CSS styling

---

## Architecture Overview

### Backend Structure

```
backend/
├── src/
│   ├── routes/        # API endpoints
│   ├── services/      # LLM integration logic
│   ├── db/            # Prisma client
│   └── server.ts      # App bootstrap
└── prisma/
    └── schema.prisma  # Data models
```

**Key decisions**

* LLM logic is encapsulated in a single service (`llm.service.ts`)
* Routes handle orchestration only
* Easy to extend for additional channels (WhatsApp, Instagram, etc.)

---

### Frontend Structure

```
frontend/
├── src/
│   ├── api/           # Backend API calls
│   ├── components/    # Chat UI components
│   ├── styles/        # Chat styles
│   ├── types.ts       # Shared types
│   └── App.tsx
```

UX is intentionally minimal and product-focused.

---

## Data Model & Persistence

### Conversation

* `id`
* `createdAt`

### Message

* `id`
* `conversationId`
* `sender` (`user` | `ai`)
* `text`
* `createdAt`

Each user and AI message is persisted and associated with a conversation session.

---

## LLM Integration

### Provider

* **Groq** using **LLaMA 3.1 – 8B Instant**
* Integrated via OpenAI-compatible API

### Why Groq?

* Free and fast inference
* Production-grade
* Easy to swap with OpenAI or Claude later
* Cost-efficient choice for early-stage products

### Prompting Strategy

* System prompt defines the AI as a **helpful e-commerce support agent**
* Hardcoded domain knowledge:

  * Shipping policy
  * Return/refund policy
  * Support hours
* Recent conversation history included for context
* Token limits applied for cost control

### Error Handling

* LLM/API failures are caught
* Backend returns a friendly fallback message
* Backend never crashes due to LLM errors

---

## API Reference

### POST `/chat/message`

**Request**

```json
{
  "message": "What is your return policy?",
  "sessionId": "optional-session-id"
}
```

**Response**

```json
{
  "reply": "We offer a 30-day hassle-free return policy...",
  "sessionId": "generated-session-id"
}
```

---

## Robustness & Validation

* Empty messages are rejected
* Long messages are handled safely
* Errors are surfaced cleanly to the UI
* No secrets committed to version control
* Graceful failure is preferred over silent failure

---

## How to Run Locally

### Prerequisites

* Node.js 18+
* npm

---

### Backend Setup

```bash
cd backend
npm install
```

Create `.env`:

```env
DATABASE_URL="file:./prisma/dev.db"
GROQ_API_KEY=your_groq_api_key_here
PORT=4000
```

Run migrations and start server:

```bash
npx prisma migrate dev --name init
npm run dev
```

Backend runs at:

```
http://localhost:4000
```

---

### Frontend Setup

```bash
cd frontend
npm install
```

Create `.env`:

```env
VITE_API_BASE_URL=http://localhost:4000
```

Start frontend:

```bash
npm run dev
```

Frontend runs at:

```
http://localhost:5173
```

---

## Trade-offs & Design Decisions

### Database

* SQLite chosen for speed and simplicity
* Easily replaceable with PostgreSQL in production

### Authentication

* No authentication implemented (out of scope)
* Conversations managed via sessionId

### Message History on Reload

* Backend supports session-based history
* Frontend does not auto-restore history to keep UI simple

### LLM Choice

* Smaller LLaMA model chosen for reliability and cost efficiency
* Architecture allows upgrading to larger models later

---

## If I Had More Time

* Restore chat history on page reload
* Add Redis for session caching
* Add basic rate limiting per session
* Support multiple messaging channels
* Admin dashboard for conversation review

---
