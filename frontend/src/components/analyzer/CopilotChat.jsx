import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send } from 'lucide-react';
import { chat } from '../../api/qa';

export default function CopilotChat({ context }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: 'user', text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await chat(input, context);
      setMessages((prev) => [...prev, { role: 'ai', text: res.data.reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: 'ai', text: 'Error: Could not reach AI copilot.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-5 pb-5">
      {/* Messages */}
      <div className="max-h-[300px] overflow-y-auto space-y-3 mb-4">
        {messages.length === 0 && (
          <p className="text-white/20 text-sm text-center py-4">
            Ask the AI copilot about these test results...
          </p>
        )}
        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] px-4 py-2.5 rounded-lg text-sm ${
                  msg.role === 'user'
                    ? 'bg-teal/10 text-teal border border-teal/20'
                    : 'bg-white/[0.03] text-white/70 border border-border-subtle'
                }`}
              >
                <TypewriterText text={msg.text} isAi={msg.role === 'ai'} />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white/[0.03] border border-border-subtle px-4 py-2.5 rounded-lg">
              <motion.span
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="text-teal text-sm font-mono"
              >
                thinking...
              </motion.span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask about test results..."
          className="flex-1 text-sm"
          id="copilot-chat-input"
        />
        <button
          onClick={handleSend}
          disabled={loading || !input.trim()}
          className="glow-button px-3"
          id="copilot-send-btn"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}

function TypewriterText({ text, isAi }) {
  const [displayed, setDisplayed] = useState(isAi ? '' : text);

  useEffect(() => {
    if (!isAi) return;
    let i = 0;
    setDisplayed('');
    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayed(text.slice(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 12);
    return () => clearInterval(interval);
  }, [text, isAi]);

  return <>{displayed}</>;
}
