# Assistant Santé

An AI-powered health assistant designed for patients with low literacy in rural or underserved communities. Users speak (or type) in French or a local language to describe their symptoms, and the app responds with simple, clear health guidance.

## Problem it solves

Many patients cannot read, making text-based health resources inaccessible. This app bridges that gap with voice input, large visual cues, and plain-language responses — no literacy required.

## Key features

- **Voice input** — tap the microphone and speak your symptoms in French (or a local language). The browser's Speech Recognition API transcribes speech in real time.
- **Quick symptom shortcuts** — one-tap buttons for common situations (fever, cough, injury, etc.) for users who cannot type.
- **Plain-language AI responses** — a health-focused system prompt instructs the AI to reply with short numbered steps, everyday vocabulary, and emojis as visual anchors.
- **Text-to-speech playback** — tap "Écouter" under any AI response to hear it read aloud.
- **Emergency escalation** — the AI is instructed to clearly flag when going to the health center is necessary.
- **Multi-provider AI** — uses Anthropic Claude (preferred), OpenAI GPT-4o-mini, or Google Gemini as fallback.

## Tech stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start |
| Frontend | React 19, TanStack Router |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 |
| AI | TanStack AI + Netlify AI Gateway |
| Language | TypeScript (strict) |
| Deployment | Netlify |

## Running locally

```bash
# Install dependencies
npm install

# Start dev server (Netlify CLI recommended for AI Gateway env vars)
npm run dev
```

Set at least one AI provider key in a `.env` file:

```
ANTHROPIC_API_KEY=your_key_here
# or
OPENAI_API_KEY=your_key_here
# or
GOOGLE_GENERATIVE_AI_API_KEY=your_key_here
```

Voice input requires a browser that supports the Web Speech API (Chrome/Edge recommended).

## Deployment

Deploy to Netlify. The Netlify AI Gateway automatically injects provider credentials, so no manual key management is needed once deployed.
