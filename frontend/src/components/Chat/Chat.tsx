import { useEffect, useMemo, useRef, useState } from "react";
import "./Chat.css";

type Msg = { role: "user" | "assistant"; text: string };

export default function Chat() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [connecting, setConnecting] = useState(true);
  const [streaming, setStreaming] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  const sessionId = useMemo(() => crypto.randomUUID(), []);

  useEffect(() => {
    const ws = new WebSocket(`ws://localhost:8000/ws`);
    wsRef.current = ws;
    ws.onopen = () => setConnecting(false);
    ws.onclose = () => setConnecting(true);
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.type === "answer") {
        setMessages((m) => [...m, { role: "assistant", text: msg.text }]);
        setIsLoading(false);
      } else if (msg.type === "token") {
        setStreaming(true);
        setIsLoading(false);
        console.log(msg.text);
        setMessages((m) => {
          const last = m[m.length - 1];
          if (last?.role === "assistant") {
            const updated = [...m];
            updated[updated.length - 1] = { role: "assistant", text: last.text + msg.text };
            return updated;
          }
          return [...m, { role: "assistant", text: msg.text }];
        });
      } else if (msg.type === "done") {
        setStreaming(false);
        setIsLoading(false);
        // ensure final text is set (already accumulated by tokens)
      }
    };
    return () => ws.close();
  }, []);

  const send = (useRag = true, stream = false) => {
    if (!wsRef.current || connecting || !input.trim() || isLoading) return;
    setMessages((m) => [...m, { role: "user", text: input }]);
    setIsLoading(true);
    wsRef.current.send(
      JSON.stringify({
        session_id: sessionId,
        message: input,
        use_rag: useRag,
        top_k: 3,
        stream,
      })
    );
    setInput("");
  };

  // Custom loading dots animation
  const LoadingDots = () => (
    <div className="loading-container">
      <div className="loading-avatar"></div>
      <div className="loading-bubble">
        <div className="loading-dots">
          <div className="loading-dot"></div>
          <div className="loading-dot"></div>
          <div className="loading-dot"></div>
        </div>
      </div>
    </div>
  );

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send(true, false);
    }
  };

  return (
    <div className="chat-container">
      {/* Header */}
      <div className="chat-header">
        <div className="chat-header-content">
          <div className="chat-logo"></div>
          <div>
            <h1 className="chat-title">AI Assistant</h1>
            <p className="chat-status">
              {connecting ? "Connecting..." : "Ready to help"}
            </p>
          </div>
        </div>
      </div>

      {/* Chat Container */}
      <div className="chat-main">
        <div className="chat-card">
          {/* Messages Area */}
          <div className="chat-messages">
            <div className="messages-container">
              {messages.length === 0 && (
                <div className="empty-state">
                  <div className="empty-icon"></div>
                  <h3 className="empty-title">Start a conversation</h3>
                  <p className="empty-description">Ask me anything and I'll do my best to help you with detailed, thoughtful responses.</p>
                </div>
              )}
              
              {messages.map((m, i) => (
                <div key={i} className={`message-row ${m.role}`}>
                  <div className={`message-avatar ${m.role}`}></div>
                  <div className={`message-bubble ${m.role}`}>
                    {m.text}
                  </div>
                </div>
              ))}
              
              {isLoading && <LoadingDots />}
              {streaming && (
                <div className="typing-indicator">
                  <div className="typing-dot"></div>
                  AI is typing...
                </div>
              )}
            </div>
          </div>

          {/* Input Area */}
          <div className="chat-input-area">
            <div className="input-container">
              <div className="input-wrapper">
                <input
                  className="chat-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message..."
                  disabled={connecting}
                />
              </div>
              <button 
                className={`send-button ${
                  connecting || isLoading || !input.trim() ? "disabled" : "enabled"
                }`}
                onClick={() => send(true, false)} 
                disabled={connecting || isLoading || !input.trim()}
              >
                {isLoading ? (
                  <>
                    <div className="loading-icon"></div>
                    <span>Sending</span>
                  </>
                ) : (
                  <>
                    <span>Send</span>
                    <div className="send-icon"></div>
                  </>
                )}
              </button>
            </div>
            
            {connecting && (
              <div className="connection-status">
                <div className="connection-spinner"></div>
                Connecting to server...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
