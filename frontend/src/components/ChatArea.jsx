import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Copy, Check, Menu } from 'lucide-react';
import AroraMark from './AroraMark';

const STARTERS = [
  {
    tag: 'Craft',
    text: 'Write a clean Express.js middleware for JWT authentication',
  },
  {
    tag: 'Perspective',
    text: 'Explain a complex technical concept using an everyday analogy',
  },
  {
    tag: 'Roadmap',
    text: 'Help me plan a focused 7-day learning sprint for React',
  },
  {
    tag: 'Spark',
    text: 'Pitch 5 clever weekend project ideas I can actually finish',
  },
];

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function FormattedText({ text }) {
  const parts = String(text || '').split(/(```[\s\S]*?```)/g);

  return (
    <div className="model-text">
      {parts.map((part, idx) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          const langMatch = part.match(/^```([a-zA-Z0-9_-]+)\n?/);
          const lang = langMatch?.[1] || '';
          const code = part.replace(/^```[a-zA-Z0-9_-]*\n?/, '').replace(/```$/, '');
          return (
            <div key={idx} className="code-block-wrap">
              {lang && <div className="code-block-lang">{lang}</div>}
              <pre>
                <code>{code}</code>
              </pre>
            </div>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </div>
  );
}

export default function ChatArea({
  user,
  messages,
  isGenerating,
  error,
  onSendMessage,
  onOpenSidebarMobile,
}) {
  const [input, setInput] = useState('');
  const [copiedIndex, setCopiedIndex] = useState(null);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  const firstName = user?.fullName?.firstName || 'friend';

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  const submitMessage = (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || isGenerating) return;
    onSendMessage(trimmed);
    if (textToSend === undefined) {
      setInput('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitMessage();
    }
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 180)}px`;
  };

  const handleCopy = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(idx);
      setTimeout(() => setCopiedIndex(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <main className="main-area">
      <header className="topbar">
        <div className="brand-title">
          <button
            className="icon-btn mobile-menu-btn"
            onClick={onOpenSidebarMobile}
            type="button"
            aria-label="Toggle menu"
          >
            <Menu size={19} />
          </button>
          <AroraMark size={22} />
          <span className="brand-wordmark">Arora Ai</span>
        </div>
      </header>

      <div className="messages-container">
        {messages.length === 0 && !isGenerating ? (
          <div className="empty-state">
            <div className="empty-eyebrow">
              <AroraMark size={20} />
              <span>At your service</span>
            </div>
            <h1 className="greeting">
              {getTimeGreeting()}, <em>{firstName}</em>.
            </h1>
            <p className="greeting-sub">Pull up a chair — what are we untangling today?</p>

            <div className="suggestions-grid">
              {STARTERS.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  className="suggestion-card"
                  onClick={() => submitMessage(s.text)}
                >
                  <span className="suggestion-tag">{s.tag}</span>
                  <span className="suggestion-text">{s.text}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="messages-inner">
            {messages.map((msg, idx) =>
              msg.role === 'user' ? (
                <div key={msg._id || idx} className="msg-row user">
                  <div className="user-bubble">{msg.content}</div>
                </div>
              ) : (
                <div key={msg._id || idx} className="msg-row model">
                  <div className="model-row">
                    <div className="model-avatar">
                      <AroraMark size={22} />
                    </div>
                    <div className="model-content-wrap">
                      <FormattedText text={msg.content} />
                      <div className="model-actions">
                        <button
                          type="button"
                          className="action-chip"
                          onClick={() => handleCopy(msg.content, idx)}
                        >
                          {copiedIndex === idx ? <Check size={13} /> : <Copy size={13} />}
                          <span>{copiedIndex === idx ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            )}

            {isGenerating && (
              <div className="msg-row model">
                <div className="model-row">
                  <div className="model-avatar">
                    <AroraMark size={22} className="pulse-soft" />
                  </div>
                  <div className="thinking-state">
                    <span className="thinking-label">Arora Ai is composing</span>
                    <span className="thinking-dots">
                      <i />
                      <i />
                      <i />
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <div className="composer-wrapper">
        {error && <div className="error-banner">{error}</div>}
        <div className="composer-box">
          <textarea
            ref={textareaRef}
            className="composer-textarea"
            rows={1}
            placeholder="Write a message to Arora Ai..."
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
          />
          <button
            type="button"
            className="send-btn"
            disabled={!input.trim() || isGenerating}
            onClick={() => submitMessage()}
            aria-label="Send message"
          >
            <ArrowUp size={18} strokeWidth={2.2} />
          </button>
        </div>
      </div>
    </main>
  );
}
