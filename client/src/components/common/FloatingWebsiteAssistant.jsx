import { useState, useRef, useEffect, useCallback, lazy, Suspense } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, X, Send, Sparkles, LoaderCircle } from "lucide-react";
import AIService from "@/services/ai.service";

// Markdown renderer is heavy; load it only when a reply is shown.
const MarkdownContent = lazy(() => import("./MarkdownContent"));

const SUGGESTIONS = [
  "How to book an appointment?",
  "How to upload medical reports?",
  "How to use AI features?",
  "What can I do as a patient?",
];

const DRAG_THRESHOLD = 5;
const DISMISS_KEY = "assistantDismissed";
const GREETING_KEY = "assistantGreetingShown";

const FloatingWebsiteAssistant = () => {
  const location = useLocation();
  const isHome = location.pathname === "/" || location.pathname === "";

  const [dismissed, setDismissed] = useState(() => {
    try { return sessionStorage.getItem(DISMISS_KEY) === "true"; }
    catch { return false; }
  });
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I'm your MediSync AI Website Assistant. Ask me anything about using the platform, or pick a suggestion below!",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [showGreeting, setShowGreeting] = useState(() => {
    try { return sessionStorage.getItem(GREETING_KEY) !== "true"; }
    catch { return true; }
  });
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const dragRef = useRef({ startX: 0, startY: 0, offsetX: 0, offsetY: 0, moved: false });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (isHome) {
      // Reset the dismissed/greeting state when navigating back home.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDismissed(false);
      try { sessionStorage.removeItem(DISMISS_KEY); } catch { /* ignore */ }
    }
  }, [isHome]);

  useEffect(() => {
    if (showGreeting) {
      const timer = setTimeout(() => {
        setShowGreeting(false);
        try { sessionStorage.setItem(GREETING_KEY, "true"); } catch { /* ignore */ }
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [showGreeting]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [open]);

  const handleMouseDown = useCallback((e) => {
    dragRef.current.startX = e.clientX;
    dragRef.current.startY = e.clientY;
    dragRef.current.offsetX = offset.x;
    dragRef.current.offsetY = offset.y;
    dragRef.current.moved = false;
    setDragging(true);
  }, [offset]);

  useEffect(() => {
    if (!dragging) return;
    const handleMouseMove = (e) => {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (Math.abs(dx) > DRAG_THRESHOLD || Math.abs(dy) > DRAG_THRESHOLD) {
        dragRef.current.moved = true;
      }
      setOffset({
        x: dx + dragRef.current.offsetX,
        y: dy + dragRef.current.offsetY,
      });
    };
    const handleMouseUp = () => setDragging(false);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [dragging]);

  const handleToggle = () => {
    if (!dragRef.current.moved) setOpen((prev) => !prev);
  };

  const handleDismiss = () => {
    setOpen(false);
    setDismissed(true);
    setShowGreeting(false);
    try { sessionStorage.setItem(DISMISS_KEY, "true"); } catch { /* ignore */ }
    try { sessionStorage.setItem(GREETING_KEY, "true"); } catch { /* ignore */ }
  };

  const dismissGreeting = () => {
    setShowGreeting(false);
    try { sessionStorage.setItem(GREETING_KEY, "true"); } catch { /* ignore */ }
  };

  const sendMessage = async (text) => {
    if (!text.trim() || loading) return;
    const userMsg = { role: "user", text: text.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const res = await AIService.websiteAssistant(text.trim());
      setMessages((prev) => [...prev, { role: "assistant", text: res.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Sorry, I'm having trouble connecting. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  if (dismissed) return null;

  return (
    <div
      className="fixed bottom-24 right-6 z-[100]"
      style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
    >
      {/* Bubble */}
      <div className="relative">
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onMouseDown={handleMouseDown}
            onClick={handleToggle}
            aria-label={open ? "Close AI assistant" : "Open AI assistant"}
            aria-expanded={open}
            className="rgb-bubble relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[var(--shadow-md)] transition-shadow duration-300 hover:shadow-[var(--shadow-md)]"
          >
            {open ? <X size={24} /> : <Bot size={24} />}
        </motion.button>
        <button
          onClick={handleDismiss}
          aria-label="Dismiss assistant"
          className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border border-white bg-[var(--danger)] text-white shadow-[var(--shadow-sm)] transition-transform hover:scale-110"
        >
          <X size={14} />
        </button>

        {/* First-visit greeting tooltip */}
        <AnimatePresence>
          {showGreeting && !open && (
            <motion.div
              initial={{ opacity: 0, x: 10, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 10, scale: 0.9 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              onClick={dismissGreeting}
              className="absolute right-full top-1/2 -translate-y-1/2 mr-3 w-[200px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 text-sm text-[var(--foreground)] shadow-lg"
              style={{ animation: "speechBounce 2s ease-in-out infinite" }}
            >
              <p className="font-medium leading-snug">Hi! I'm your Website Assistant <span className="text-[var(--primary)]">👋</span></p>
              <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">Click me to ask anything!</p>
              <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1.5">
                <div className="h-0 w-0 border-y-[5px] border-y-transparent border-l-[6px] border-l-[var(--card)]" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Popup */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute bottom-16 right-0 flex w-[320px] flex-col rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[0_20px_60px_rgba(15,23,42,.14)] h-[440px]"
          >
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--primary)]/10">
                <Sparkles size={14} className="text-[var(--primary)]" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[var(--foreground)]">Website Assistant</p>
                <p className="text-[11px] text-[var(--muted-foreground)]">Ask me anything about MediSync AI</p>
              </div>
              <button
                onClick={handleDismiss}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--muted-foreground)] transition-colors hover:bg-[var(--secondary)] hover:text-[var(--foreground)]"
              >
                <X size={15} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                        : "bg-[var(--secondary)] text-[var(--foreground)]"
                    }`}
                  >
                    {msg.role === "assistant" ? (
                      <div className="prose prose-sm max-w-none [&_p]:m-0 [&_ul]:m-0 [&_ol]:m-0 [&_li]:my-0.5">
                        {i === 0 ? (
                          // Greeting is plain text; deferring the markdown
                          // chunk until a real AI reply arrives.
                          msg.text
                        ) : (
                          <Suspense fallback={<span>{msg.text}</span>}>
                            <MarkdownContent>{msg.text}</MarkdownContent>
                          </Suspense>
                        )}
                      </div>
                    ) : (
                      msg.text
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl bg-[var(--secondary)] px-3.5 py-2">
                    <LoaderCircle size={16} className="animate-spin text-[var(--muted-foreground)]" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions */}
            {messages.length === 1 && !loading && (
              <div className="px-4 pb-2 space-y-1.5">
                <p className="text-[11px] font-medium text-[var(--muted-foreground)]">QUICK HELP</p>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => sendMessage(s)}
                      className="rounded-full border border-[var(--border)] px-3 py-1 text-[11px] font-medium text-[var(--muted-foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <div className="border-t border-[var(--border)] px-4 py-3">
              <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 transition-colors focus-within:border-[var(--primary)]">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type your question..."
                  className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted-foreground)]"
                />
                <button
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || loading}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--muted-foreground)] transition-colors hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[var(--muted-foreground)]"
                >
                  <Send size={15} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FloatingWebsiteAssistant;
