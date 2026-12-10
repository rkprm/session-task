import React, { useEffect, useRef } from "react";

export default function ChatMessageList({ messages, onSelectOption }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="chat-body">
      {messages.map((m, idx) => (
        <div key={idx} className="msg-group">
          <div className={`msg ${m.sender}`}>{m.text}</div>
          {m.options && m.options.length > 0 && (
            <div className="quick-replies">
              {m.options.map((opt, i) => (
                <button key={i} className="opt-btn" onClick={() => onSelectOption(opt)}>
                  {opt}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
