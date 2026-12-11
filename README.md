# Feedback Autoreply — AI Feedback Response Automation

A feedback form that **answers every message**. Visitors leave their name, email and feedback; an **n8n** workflow stores it in **Supabase**, asks **Groq** to write a personal reply, and sends it back through the **Gmail API** — usually within seconds.

![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white) ![Tailwind](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white) ![n8n](https://img.shields.io/badge/n8n-workflow-ea4b71?logo=n8n&logoColor=white)

## How it works

```
Browser form ──POST JSON──▶ n8n Webhook ──▶ Supabase (store feedback)
                                   │
                                   ├──▶ Groq LLM (write a personal reply)
                                   └──▶ Gmail API (email the reply)
```

The request body is:

```json
{ "name": "Jane Doe", "email": "jane@example.com", "feedback": "Loved the onboarding!" }
```

## Features

- Stationery-style UI with a wax seal that "listens" while you type and stamps a check on success
- Inline validation (name, email format, feedback) with accessible error messages
- Loading state, success / error dialog, keyboard friendly (Esc closes)
- Responsive from phones to wide screens; respects reduced-motion settings

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, Motion, Lucide icons |
| Automation | n8n (webhook → Supabase → Groq → Gmail) |
| AI | Groq LLM API |
| Data | Supabase (PostgreSQL) |

## Run locally

```bash
git clone https://github.com/Hassan-Shahzad2/Feedback_responser.git
cd Feedback_responser
npm install
npm run dev        # http://localhost:5173
```

The form posts to the production n8n webhook by default. To point it at your own workflow, create `.env.local`:

```bash
VITE_WEBHOOK_URL=https://your-n8n-instance/webhook/feedback
```

## Build & deploy

```bash
npm run build      # outputs static files to ./dist
```

Deploy `dist/` to any static host. On **Render** (Static Site): build command `npm install && npm run build`, publish directory `dist`.

## Project structure

```
├── index.html          # Vite entry
├── src/
│   ├── App.tsx         # form, seal animation, result dialog
│   ├── main.tsx
│   └── index.css       # Tailwind theme (ink / paper / rust palette)
└── vite.config.ts
```

## Author

**Muhammad Hassan Shahzad** — AI Systems Developer · [GitHub](https://github.com/Hassan-Shahzad2) · [LinkedIn](https://www.linkedin.com/in/muhammad-hassan-shahzad-182439388)
