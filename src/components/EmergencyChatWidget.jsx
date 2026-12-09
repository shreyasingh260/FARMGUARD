/**
 * FarmGuard Emergency Agro-Assistant Floating Chat Widget
 * Floating action button in the bottom-right corner with a slide-up emergency advisory modal.
 * Uses Gemini API connected via FastAPI microservice with field & farmer context.
 */
import { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  Bot,
  ChevronDown,
  Loader2,
  Maximize2,
  MessageCircle,
  Minimize2,
  PhoneCall,
  Send,
  ShieldAlert,
  Sparkles,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useLanguage } from '../i18n.jsx'
import { sendEmergencyChatMessage } from '../services/mlApi.js'

export default function EmergencyChatWidget() {
  const { farmer, user } = useAuth()
  const { language } = useLanguage()
  const isHi = language === 'hi'

  const [isOpen, setIsOpen] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const [inputMessage, setInputMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        isHi
          ? 'नमस्ते! मैं आपका फार्मगार्ड आपातकालीन कृषि सलाहकार हूँ। फसल रोग, कीट प्रकोप, अत्यधिक बारिश/जलभराव या तत्काल स्प्रे संबंधी कोई भी सवाल पूछें।'
          : 'Namaste! I am your FarmGuard Emergency Agricultural Assistant. Ask me anything urgent about crop diseases, pest outbreaks, unexpected rain/waterlogging, or urgent spray dosages.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ])

  // Reset initial greeting if language switches and no user messages yet
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].role === 'assistant') {
        return [
          {
            role: 'assistant',
            content: isHi
              ? 'नमस्ते! मैं आपका फार्मगार्ड आपातकालीन कृषि सलाहकार हूँ। फसल रोग, कीट प्रकोप, अत्यधिक बारिश/जलभराव या तत्काल स्प्रे संबंधी कोई भी सवाल पूछें।'
              : 'Namaste! I am your FarmGuard Emergency Agricultural Assistant. Ask me anything urgent about crop diseases, pest outbreaks, unexpected rain/waterlogging, or urgent spray dosages.',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]
      }
      return prev
    })
  }, [isHi])

  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    if (isOpen && !minimized) {
      scrollToBottom()
    }
  }, [messages, isOpen, minimized])

  const handleSendMessage = async (e) => {
    e?.preventDefault()
    const trimmed = inputMessage.trim()
    if (!trimmed || loading) return

    const userMsg = {
      role: 'user',
      content: trimmed,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }

    setMessages((prev) => [...prev, userMsg])
    setInputMessage('')
    setLoading(true)

    try {
      const historyPayload = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }))

      const farmerContext = {
        farmerName: farmer?.farmerName || user?.name,
        crop: farmer?.crop || farmer?.cropType || 'Rice',
        growthStage: farmer?.growthStage || 'Vegetative',
        state: farmer?.state || 'Uttar Pradesh',
        district: farmer?.district || 'Gorakhpur',
        soilDrainage: farmer?.soilDrainage || 'Average',
        language: isHi ? 'hi' : 'en',
      }

      const res = await sendEmergencyChatMessage(trimmed, historyPayload, farmerContext)
      const assistantReply = {
        role: 'assistant',
        content: res.reply || (isHi ? 'कृपया तुरंत अपने निकटतम कृषि विज्ञान केंद्र (KVK) से संपर्क करें।' : 'Please consult your nearest Krishi Vigyan Kendra (KVK) immediately.'),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      setMessages((prev) => [...prev, assistantReply])
    } catch (err) {
      const errorMsg = {
        role: 'assistant',
        content: isHi
          ? '🚨 तत्काल सूचना: नेटवर्क से संपर्क नहीं हो पा रहा है। तत्काल कृषि सहायता के लिए कृपया किसान कॉल सेंटर के टोल-फ्री नंबर 1800-180-1551 (सुबह 6 से रात 10 बजे) पर संपर्क करें।'
          : '🚨 Urgent notice: Unable to contact network right now. For urgent agricultural assistance, please call the Kisan Call Centre at toll-free 1800-180-1551 (6 AM – 10 PM daily).',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      setMessages((prev) => [...prev, errorMsg])
    } finally {
      setLoading(false)
    }
  }

  // Quick emergency prompts
  const quickPrompts = isHi
    ? [
        'फसल में पीलापन या धब्बे',
        'खेत से जलभराव कैसे निकालें?',
        'तुरंत फंगीसाइड / कीटनाशक स्प्रे',
        'भारी बारिश से बचाव के उपाय',
      ]
    : [
        'Sudden leaf yellowing / spots',
        'How to clear field waterlogging?',
        'Urgent fungicide dosage',
        'Heavy rain forecast advice',
      ]

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end print:hidden">
      {/* Floating Chat Modal */}
      {isOpen && (
        <div
          className={`mb-3 w-[92vw] sm:w-[400px] bg-white rounded-2xl shadow-2xl border border-[#E2EAE2] overflow-hidden flex flex-col transition-all duration-200 ${
            minimized ? 'h-14' : 'h-[540px]'
          }`}
        >
          {/* Header */}
          <div className="bg-[#14532D] text-white px-4 py-3 flex items-center justify-between select-none">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-white/15 text-[#A7C4A0]">
                <Bot size={18} />
              </span>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-xs font-bold leading-tight">
                    {isHi ? 'फार्मगार्ड कृषि सलाहकार' : 'FarmGuard Agro-Assistant'}
                  </h3>
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                </div>
                <p className="text-[10px] text-white/70">
                  {farmer?.crop ? `${farmer.crop} · ${farmer.state || (isHi ? 'भारत' : 'India')}` : (isHi ? 'आपातकालीन सलाह' : 'Emergency Advisory')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMinimized((v) => !v)}
                className="p-1 rounded-lg hover:bg-white/15 text-white/80 transition"
                title={minimized ? (isHi ? 'बड़ा करें' : 'Expand chat') : (isHi ? 'छोटा करें' : 'Minimize chat')}
              >
                {minimized ? <Maximize2 size={14} /> : <Minimize2 size={14} />}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg hover:bg-white/15 text-white/80 transition"
                title={isHi ? 'बंद करें' : 'Close chat'}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {!minimized && (
            <>
              {/* Emergency Hotline Header Pill */}
              <div className="bg-[#FEF3C7] border-b border-amber-200 px-3 py-1.5 text-[10px] text-[#92400E] flex items-center justify-between">
                <span className="flex items-center gap-1 font-semibold">
                  <AlertTriangle size={12} className="text-amber-700" />
                  {isHi ? 'आपातकालीन हेल्पलाइन:' : 'Emergency Hotline:'}
                </span>
                <a
                  href="tel:18001801551"
                  className="font-bold underline hover:text-black flex items-center gap-1"
                >
                  <PhoneCall size={10} />
                  {isHi ? 'किसान कॉल सेंटर 1800-180-1551' : 'Kisan Call Centre 1800-180-1551'}
                </a>
              </div>

              {/* Message List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAFCFA] text-xs">
                {messages.map((m, idx) => {
                  const isUser = m.role === 'user'
                  return (
                    <div
                      key={idx}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                          isUser
                            ? 'bg-[#14532D] text-white rounded-br-xs'
                            : 'bg-white text-[#17231C] border border-[#E2EAE2] rounded-bl-xs shadow-2xs'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{m.content}</p>
                      </div>
                      <span className="text-[9px] text-[#647067] mt-1 px-1">{m.time}</span>
                    </div>
                  )
                })}

                {loading && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-white border border-[#E2EAE2] w-fit text-xs text-[#647067]">
                    <Loader2 size={14} className="animate-spin text-[#228B45]" />
                    <span>{isHi ? 'खेत की स्थिति का विश्लेषण और सलाह तैयार हो रही है...' : 'Analyzing field context & drafting urgent guidance...'}</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick suggestion pills */}
              <div className="px-3 py-2 bg-white border-t border-[#E2EAE2] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {quickPrompts.map((q, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setInputMessage(q)
                    }}
                    className="shrink-0 text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#F0F7EF] text-[#14532D] hover:bg-[#14532D] hover:text-white transition border border-[#E2EAE2]"
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Input Form */}
              <form
                onSubmit={handleSendMessage}
                className="p-3 bg-white border-t border-[#E2EAE2] flex items-center gap-2"
              >
                <input
                  type="text"
                  placeholder={isHi ? 'फसल रोग, कीट या आपातकालीन सवाल पूछें...' : 'Ask urgent question (Hindi / English)...'}
                  className="fg-input text-xs py-2 px-3 flex-1"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={!inputMessage.trim() || loading}
                  className="grid h-9 w-9 place-items-center rounded-xl bg-[#14532D] text-white hover:bg-[#228B45] disabled:opacity-50 transition shrink-0"
                  aria-label={isHi ? 'संदेश भेजें' : 'Send message'}
                >
                  <Send size={15} />
                </button>
              </form>
            </>
          )}
        </div>
      )}

      {/* Floating Action Button (Corner Bot Icon) */}
      <button
        type="button"
        onClick={() => {
          setIsOpen((v) => !v)
          setMinimized(false)
        }}
        className="group relative flex items-center gap-2.5 rounded-full bg-[#14532D] text-white px-4 py-3 shadow-xl hover:bg-[#228B45] hover:scale-105 active:scale-95 transition-all duration-200 border-2 border-white"
        aria-label={isHi ? 'आपातकालीन कृषि चैट खोलें' : 'Open emergency crop advisory chat'}
      >
        <span className="grid h-6 w-6 place-items-center rounded-full bg-white/20 text-[#A7C4A0]">
          <Bot size={16} />
        </span>
        <span className="text-xs font-extrabold tracking-wide hidden sm:inline">
          {isOpen ? (isHi ? 'सलाह बंद करें' : 'Close Advisory') : (isHi ? 'आपातकालीन कृषि चैट' : 'Emergency Agro Chat')}
        </span>
        <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
        </span>
      </button>
    </div>
  )
}
