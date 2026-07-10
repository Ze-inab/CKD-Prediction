import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, X, Send, Brain } from 'lucide-react';

const accentColor = '#9BBEC7';
const textColor = '#3A506B';

const quickReplies = [
  'What is eGFR?',
  'How to reduce creatinine?',
  'CKD diet tips',
  'When to see a doctor?',
];

const ckdResponses: { keywords: string[]; response: string }[] = [
  {
    keywords: ['egfr', 'glomerular'],
    response: 'eGFR (Estimated Glomerular Filtration Rate) measures how well your kidneys filter waste. A normal eGFR is above 60 mL/min. Values below 60 may indicate CKD. Your doctor monitors this over time to track progression.',
  },
  {
    keywords: ['creatinine'],
    response: 'Creatinine is a waste product filtered by your kidneys. High creatinine (above 1.2 mg/dL for women, 1.4 for men) can suggest reduced kidney function. Staying hydrated and reducing protein intake may help keep it lower.',
  },
  {
    keywords: ['diet', 'food', 'eat', 'nutrition', 'sodium', 'salt', 'protein'],
    response: 'For CKD, a kidney-friendly diet includes:\n• Low sodium (< 2g/day) — avoid processed foods\n• Moderate protein (50g/day)\n• Limit potassium & phosphorus if advised\n• Stay hydrated (1.5–2L water/day)\n\nAlways consult your doctor for a personalized plan.',
  },
  {
    keywords: ['water', 'drink', 'hydrat'],
    response: 'Staying hydrated helps your kidneys flush waste. For most CKD patients, drinking 1.5 to 2 liters of water per day is recommended — unless your doctor advises otherwise due to fluid retention.',
  },
  {
    keywords: ['exercise', 'activity', 'walk', 'physical'],
    response: 'Light daily exercise like 20–30 minutes of gentle walking helps control blood pressure and blood sugar, both of which protect your kidneys. Avoid heavy workouts. Always check with your doctor first.',
  },
  {
    keywords: ['blood pressure', 'hypertension', 'bp'],
    response: 'Controlling blood pressure is critical for CKD. Target: below 130/80 mmHg. Take your medication as prescribed, reduce salt, exercise lightly, and avoid stress. High BP damages kidney blood vessels over time.',
  },
  {
    keywords: ['medication', 'medicine', 'drug', 'pill'],
    response: 'Take all prescribed medications regularly and never skip doses. Avoid NSAIDs (like ibuprofen) as they can harm kidneys. Always inform your doctor about any supplements or over-the-counter drugs you take.',
  },
  {
    keywords: ['symptom', 'feeling', 'swelling', 'fatigue', 'tired', 'appetite', 'urine', 'urination'],
    response: 'Common CKD symptoms include fatigue, swollen feet/ankles, reduced appetite, frequent urination at night, and difficulty concentrating. If symptoms worsen suddenly, contact your doctor promptly.',
  },
  {
    keywords: ['stage', 'ckd stage', 'stage 3', 'stage 4'],
    response: 'CKD is classified in 5 stages based on eGFR:\n• Stage 1–2: Mild (eGFR > 60)\n• Stage 3: Moderate (eGFR 30–59)\n• Stage 4: Severe (eGFR 15–29)\n• Stage 5: Kidney failure (eGFR < 15)\n\nEarly detection and lifestyle changes can slow progression significantly.',
  },
  {
    keywords: ['doctor', 'when', 'visit', 'appointment', 'see'],
    response: 'You should see your doctor if:\n• Your eGFR drops significantly\n• You have new or worsening symptoms\n• Your blood pressure is consistently high\n• You feel severe fatigue or swelling\n\nRegular check-ups every 3–6 months are recommended for CKD patients.',
  },
  {
    keywords: ['retinal', 'eye', 'scan', 'image'],
    response: 'Retinal scans help our AI detect early signs of kidney disease through changes in eye blood vessels. These changes often appear before symptoms develop, making early detection possible.',
  },
  {
    keywords: ['ai', 'prediction', 'risk', 'score'],
    response: 'Our AI combines your lab results and retinal scan to calculate your CKD risk level (Low / Medium / High). The risk score reflects the probability of CKD progression — not a diagnosis. Always discuss results with your doctor.',
  },
  {
    keywords: ['hello', 'hi', 'hey', 'help', 'start'],
    response: 'Hello! I\'m your AI Health Coach. I can help you understand your CKD results, give lifestyle tips, and answer general questions about kidney health. What would you like to know?',
  },
];

function getResponse(input: string): string {
  const lower = input.toLowerCase();
  for (const item of ckdResponses) {
    if (item.keywords.some((k) => lower.includes(k))) {
      return item.response;
    }
  }
  return 'That\'s a great question. For specific medical advice about your condition, please consult your doctor. I can help with general CKD information, diet tips, medication reminders, and lifestyle guidance. 😊';
}

export function FloatingChatButton() {
  const [isOpen, setIsOpen] = useState(false);
  const chatWindowRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hello! I\'m your AI Health Coach 🧠\n\nI can help you with:\n• Understanding your lab results\n• CKD diet and lifestyle tips\n• Medication reminders\n• When to see your doctor\n\nWhat would you like to know?' },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = (text: string) => {
    const msg = text || inputMessage;
    if (!msg.trim()) return;
    setMessages((prev) => [...prev, { role: 'user', text: msg }]);
    setInputMessage('');
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [...prev, { role: 'assistant', text: getResponse(msg) }]);
    }, 900);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        isOpen &&
        chatWindowRef.current &&
        buttonRef.current &&
        !chatWindowRef.current.contains(e.target as Node) &&
        !buttonRef.current.contains(e.target as Node)
      ) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <>
      <motion.button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50 w-14 h-14 md:w-16 md:h-16 rounded-full shadow-xl flex items-center justify-center text-white"
        style={{ backgroundColor: accentColor }}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.95 }}
      >
        <AnimatePresence mode="wait">
          {isOpen
            ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}><X className="w-6 h-6 md:w-7 md:h-7" /></motion.div>
            : <motion.div key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}><MessageCircle className="w-6 h-6 md:w-7 md:h-7" /></motion.div>
          }
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={chatWindowRef}
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.94 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-20 md:bottom-24 left-4 right-4 md:left-auto md:right-6 z-40 md:w-[420px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden"
            style={{ height: 'min(520px, calc(100vh - 120px))' }}
          >
            {/* Header */}
            <div className="px-4 py-3 flex items-center gap-3 flex-shrink-0" style={{ backgroundColor: accentColor }}>
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-white font-semibold text-sm">AI Health Coach</h3>
                <p className="text-white/80 text-xs">CKD Support Assistant</p>
              </div>
              <div className="w-2 h-2 rounded-full bg-green-300 flex-shrink-0" />
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ backgroundColor: '#F9FAFB' }}>
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.role === 'assistant' && (
                    <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mr-2 mt-0.5" style={{ backgroundColor: accentColor + '25' }}>
                      <Brain className="w-3.5 h-3.5" style={{ color: accentColor }} />
                    </div>
                  )}
                  <div
                    className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-sm whitespace-pre-line leading-relaxed ${
                      msg.role === 'user'
                        ? 'text-white rounded-br-sm'
                        : 'bg-white text-gray-800 rounded-bl-sm shadow-sm border border-gray-100'
                    }`}
                    style={msg.role === 'user' ? { backgroundColor: accentColor } : {}}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mr-2" style={{ backgroundColor: accentColor + '25' }}>
                    <Brain className="w-3.5 h-3.5" style={{ color: accentColor }} />
                  </div>
                  <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm flex items-center gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.div key={i} className="w-2 h-2 rounded-full" style={{ backgroundColor: accentColor }}
                        animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Replies */}
            <div className="px-3 py-2 flex gap-2 overflow-x-auto flex-shrink-0 border-t border-gray-100 bg-white">
              {quickReplies.map((q) => (
                <button key={q} onClick={() => handleSend(q)}
                  className="whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium border transition-all flex-shrink-0"
                  style={{ color: accentColor, borderColor: accentColor + '50', backgroundColor: accentColor + '08' }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = accentColor + '18'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = accentColor + '08'; }}>
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-gray-200 bg-white flex-shrink-0">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend('')}
                  placeholder="Ask about your health..."
                  className="flex-1 px-4 py-2.5 rounded-xl border text-sm outline-none transition-all"
                  style={{ borderColor: '#E5E7EB', color: textColor }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = accentColor; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#E5E7EB'; }}
                />
                <button onClick={() => handleSend('')}
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white transition-opacity hover:opacity-90 flex-shrink-0"
                  style={{ backgroundColor: accentColor }}>
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[10px] text-center mt-1.5" style={{ color: '#9CA3AF' }}>
                Not a substitute for professional medical advice
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
