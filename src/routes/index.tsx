import { useEffect, useRef, useState, useCallback } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Mic, MicOff, Send, Square, Volume2 } from 'lucide-react'
import { Streamdown } from 'streamdown'

import { useAIChat } from '@/lib/ai-hook'
import type { ChatMessages } from '@/lib/ai-hook'

// Quick symptom prompts for common health concerns
const QUICK_SYMPTOMS = [
  { emoji: '🌡️', label: 'Fièvre', prompt: 'Mon enfant a de la fièvre' },
  { emoji: '🤢', label: 'Vomissements', prompt: "J'ai des vomissements et des nausées" },
  { emoji: '😷', label: 'Toux', prompt: "J'ai une toux qui dure depuis plusieurs jours" },
  { emoji: '🤕', label: 'Douleur', prompt: "J'ai une forte douleur" },
  { emoji: '🩹', label: 'Blessure', prompt: "J'ai une blessure" },
  { emoji: '💊', label: 'Médicament', prompt: 'Comment donner un médicament ?' },
]

function speak(text: string) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const clean = text.replace(/[*_#`]/g, '').replace(/\n+/g, ' ')
  const utterance = new SpeechSynthesisUtterance(clean)
  utterance.lang = 'fr-FR'
  utterance.rate = 0.9
  window.speechSynthesis.speak(utterance)
}

function Messages({
  messages,
  isLoading,
}: {
  messages: ChatMessages
  isLoading: boolean
}) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  if (!messages.length) return null

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 min-h-0">
      {messages.map((message) => {
        const isAssistant = message.role === 'assistant'
        const textContent = message.parts
          .filter((p) => p.type === 'text')
          .map((p) => (p as any).content)
          .join('')

        return (
          <div
            key={message.id}
            className={`flex gap-3 ${isAssistant ? 'items-start' : 'items-start flex-row-reverse'}`}
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0 shadow-sm ${
                isAssistant
                  ? 'bg-emerald-100 border-2 border-emerald-300'
                  : 'bg-blue-100 border-2 border-blue-300'
              }`}
            >
              {isAssistant ? '🏥' : '🧑'}
            </div>
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-sm ${
                isAssistant
                  ? 'bg-white border border-emerald-100 rounded-tl-sm'
                  : 'bg-blue-500 text-white rounded-tr-sm'
              }`}
            >
              {isAssistant ? (
                <div className="prose prose-sm max-w-none text-gray-800 text-base leading-relaxed">
                  <Streamdown>{textContent}</Streamdown>
                  {textContent && (
                    <button
                      onClick={() => speak(textContent)}
                      className="mt-2 flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-800"
                      title="Écouter la réponse"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Écouter
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-base leading-relaxed">{textContent}</p>
              )}
            </div>
          </div>
        )
      })}
      {isLoading && (
        <div className="flex gap-3 items-start">
          <div className="w-10 h-10 rounded-full bg-emerald-100 border-2 border-emerald-300 flex items-center justify-center text-xl flex-shrink-0">
            🏥
          </div>
          <div className="bg-white border border-emerald-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
            <div className="flex gap-1 items-center h-6">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:0ms]" />
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:150ms]" />
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:300ms]" />
            </div>
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  )
}

function VoiceButton({
  onTranscript,
  disabled,
}: {
  onTranscript: (text: string) => void
  disabled: boolean
}) {
  const [isListening, setIsListening] = useState(false)
  const [isSupported] = useState(() => 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window)
  const recognitionRef = useRef<any>(null)

  const startListening = useCallback(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) return

    const recognition = new SpeechRecognition()
    recognition.lang = 'fr-FR'
    recognition.continuous = false
    recognition.interimResults = false

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript
      onTranscript(transcript)
      setIsListening(false)
    }

    recognition.onerror = () => setIsListening(false)
    recognition.onend = () => setIsListening(false)

    recognitionRef.current = recognition
    recognition.start()
    setIsListening(true)
  }, [onTranscript])

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop()
    setIsListening(false)
  }, [])

  if (!isSupported) return null

  return (
    <button
      type="button"
      onClick={isListening ? stopListening : startListening}
      disabled={disabled}
      className={`w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 shadow-md transition-all duration-200 disabled:opacity-40 ${
        isListening
          ? 'bg-red-500 text-white scale-110 animate-pulse'
          : 'bg-emerald-500 text-white hover:bg-emerald-600 active:scale-95'
      }`}
      title={isListening ? 'Arrêter' : 'Parler'}
    >
      {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
    </button>
  )
}

function Home() {
  const [input, setInput] = useState('')
  const { messages, sendMessage, isLoading, stop } = useAIChat()

  const handleSend = useCallback(
    (text: string) => {
      const trimmed = text.trim()
      if (!trimmed || isLoading) return
      sendMessage(trimmed)
      setInput('')
    },
    [isLoading, sendMessage],
  )

  const handleVoiceTranscript = useCallback(
    (transcript: string) => {
      handleSend(transcript)
    },
    [handleSend],
  )

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-emerald-600 text-white px-4 py-3 flex items-center gap-3 shadow-md flex-shrink-0">
        <span className="text-2xl">🏥</span>
        <div>
          <h1 className="text-lg font-bold leading-tight">Assistant Santé</h1>
          <p className="text-emerald-100 text-xs">Parlez, nous vous aidons</p>
        </div>
      </header>

      {/* Welcome screen */}
      {messages.length === 0 && (
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-6 text-center overflow-y-auto">
          <div className="text-6xl mb-4">🩺</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Bonjour !
          </h2>
          <p className="text-gray-500 text-base mb-8 max-w-xs">
            Dites-nous votre problème de santé en appuyant sur le microphone ou choisissez ci-dessous.
          </p>
          <div className="grid grid-cols-3 gap-3 w-full max-w-xs mb-6">
            {QUICK_SYMPTOMS.map((s) => (
              <button
                key={s.label}
                onClick={() => handleSend(s.prompt)}
                className="flex flex-col items-center gap-1.5 bg-white border-2 border-emerald-100 rounded-xl p-3 shadow-sm hover:border-emerald-400 hover:bg-emerald-50 active:scale-95 transition-all"
              >
                <span className="text-3xl">{s.emoji}</span>
                <span className="text-xs font-medium text-gray-700 leading-tight">{s.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      {messages.length > 0 && (
        <Messages messages={messages} isLoading={isLoading} />
      )}

      {/* Input area */}
      <div className="border-t bg-white px-4 py-3 flex-shrink-0 shadow-[0_-2px_8px_rgba(0,0,0,0.06)]">
        {isLoading && (
          <div className="flex justify-center mb-2">
            <button
              onClick={stop}
              className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-red-300 text-red-600 text-sm font-medium hover:bg-red-50"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              Arrêter
            </button>
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSend(input)
          }}
          className="flex items-center gap-2"
        >
          <VoiceButton onTranscript={handleVoiceTranscript} disabled={isLoading} />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Écrivez votre message…"
            className="flex-1 rounded-full border border-gray-300 px-4 py-3 text-base focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 bg-gray-50"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center disabled:opacity-40 hover:bg-emerald-600 active:scale-95 transition-all shadow-md flex-shrink-0"
            title="Envoyer"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  )
}

export const Route = createFileRoute('/')({
  component: Home,
})
