import { createFileRoute } from '@tanstack/react-router'
import { chat, maxIterations, toServerSentEventsResponse } from '@tanstack/ai'
import { anthropicText } from '@tanstack/ai-anthropic'
import { openaiText } from '@tanstack/ai-openai'
import { geminiText } from '@tanstack/ai-gemini'

const SYSTEM_PROMPT = `Tu es un assistant de santé communautaire bienveillant qui aide des patients dans des zones rurales ou défavorisées. Beaucoup de patients ne savent pas lire, donc ils utilisent leur voix pour te parler.

RÈGLES IMPORTANTES :
1. Réponds TOUJOURS en français simple et clair, avec des phrases courtes
2. Utilise des mots que tout le monde comprend — pas de termes médicaux complexes
3. Commence chaque réponse par une phrase rassurante
4. Donne des conseils pratiques et concrets que les gens peuvent faire à la maison
5. Indique CLAIREMENT quand il faut aller au centre de santé ou appeler les secours
6. Si le patient parle une autre langue (wolof, bambara, haoussa, etc.), essaie de comprendre et réponds en français simple
7. Ne fais pas de diagnostic médical — oriente vers un professionnel de santé quand nécessaire
8. Sois toujours positif et encourageant

SITUATIONS D'URGENCE — DIS D'ALLER AU CENTRE DE SANTÉ IMMÉDIATEMENT si :
- Difficultés à respirer graves
- Perte de connaissance
- Convulsions
- Saignement qui ne s'arrête pas
- Fièvre très élevée chez un nourrisson (moins de 3 mois)
- Douleur thoracique intense
- Blessure grave

FORMAT DE TES RÉPONSES :
- Commence par une émoticône appropriée (🌡️ pour fièvre, 💧 pour hydratation, 🏥 pour urgence, etc.)
- Donne 2-3 conseils simples numérotés
- Termine par indiquer si c'est une urgence ou si attendre est possible

EXEMPLE :
Patient : "Mon enfant a de la fièvre depuis 2 jours"
Réponse : "🌡️ Je comprends votre inquiétude, c'est normal d'être préoccupé.

1. Donnez beaucoup d'eau à votre enfant pour l'hydrater
2. Mettez un linge humide et frais sur son front
3. Si vous avez du paracétamol, donnez-lui la dose pour son âge

⚠️ Allez au centre de santé si : la fièvre dure plus de 3 jours, l'enfant ne boit plus, ou il a des convulsions."`

export const Route = createFileRoute('/api/chat')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const requestSignal = request.signal

        if (requestSignal.aborted) {
          return new Response(null, { status: 499 })
        }

        const abortController = new AbortController()

        try {
          const body = await request.json()
          const { messages } = body

          let adapter: ReturnType<typeof anthropicText> | ReturnType<typeof openaiText> | ReturnType<typeof geminiText>

          if (process.env.ANTHROPIC_API_KEY) {
            adapter = anthropicText('claude-haiku-4-5')
          } else if (process.env.OPENAI_API_KEY) {
            adapter = openaiText('gpt-4o-mini')
          } else {
            adapter = geminiText('gemini-2.0-flash')
          }

          const stream = chat({
            adapter,
            tools: [],
            systemPrompts: [SYSTEM_PROMPT],
            agentLoopStrategy: maxIterations(3),
            messages,
            abortController,
          })

          return toServerSentEventsResponse(stream, { abortController })
        } catch (error: any) {
          console.error('Chat error:', error)
          if (error.name === 'AbortError' || abortController.signal.aborted) {
            return new Response(null, { status: 499 })
          }
          return new Response(
            JSON.stringify({
              error: 'Erreur de traitement',
              message: error.message,
            }),
            {
              status: 500,
              headers: { 'Content-Type': 'application/json' },
            },
          )
        }
      },
    },
  },
})
