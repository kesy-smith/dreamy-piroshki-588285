# AGENTS.md

Project overview for AI agents and developers.

## What this project is

An AI-powered health assistant for low-literacy patients. Users speak or tap symptom shortcuts to describe health concerns; the AI responds with simple numbered advice in French. Built on TanStack Start, deployed on Netlify.

## Directory structure

```
src/
├── routes/
│   ├── __root.tsx        # HTML shell — sets lang="fr", app title, theme-color
│   ├── index.tsx         # Main UI: voice input, quick symptom grid, chat messages, TTS playback
│   └── api.chat.ts       # POST /api/chat — AI provider selection + health system prompt
├── lib/
│   ├── ai-hook.ts        # useAIChat hook (SSE connection to /api/chat)
│   └── weather-tools.ts  # Legacy weather tool (unused — do not import)
└── styles.css            # Tailwind 4 + custom prose/scrollbar styles

public/                   # Static assets (favicon, logos)
```

## Key architectural decisions

### Voice input (client-side only)
`index.tsx` uses the browser-native `SpeechRecognition` / `webkitSpeechRecognition` API — no third-party speech SDK. Detected at runtime; the mic button is hidden when unsupported. Language is `fr-FR`. On voice result, the transcript is sent directly as a chat message.

### Text-to-speech
`window.speechSynthesis` reads AI responses aloud when the user taps "Écouter". Strips markdown symbols before speaking.

### AI provider selection (server-side)
`api.chat.ts` checks env vars in order: `ANTHROPIC_API_KEY` → `OPENAI_API_KEY` → falls back to Gemini. Models used: `claude-haiku-4-5`, `gpt-4o-mini`, `gemini-2.0-flash`. On Netlify, AI Gateway injects keys automatically.

### Health system prompt
The system prompt (in `api.chat.ts`) instructs the AI to:
- Reply in simple French with short numbered steps
- Use emojis as visual anchors for low-literacy users
- Always flag emergencies that require visiting a health center
- Never use medical jargon

### Quick symptom shortcuts
Six hardcoded buttons in `QUICK_SYMPTOMS` (top of `index.tsx`) let users send a preset message without typing or speaking. Add/edit entries there to change available shortcuts.

## Coding conventions

- Components: PascalCase, colocated in `src/routes/` or `src/components/`
- Hooks: camelCase in `src/lib/`
- Tailwind utility classes only (no CSS modules)
- TypeScript strict mode; `type` keyword for type-only imports
- No comments unless the *why* is non-obvious

## Environment variables

| Variable | Purpose |
|----------|---------|
| `ANTHROPIC_API_KEY` | Anthropic Claude (preferred provider) |
| `OPENAI_API_KEY` | OpenAI fallback |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Gemini fallback |

## Dev commands

```bash
npm run dev      # Start dev server (port 3000 / Netlify CLI on 8888)
npm run build    # Production build
```
