import React, { useState } from "react";
import { Send } from "lucide-react";

export default function ChatInput({ onSend }) {
  const [text, setText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text);
    setText("");
  };

  return (
    <form className="chat-footer" onSubmit={handleSubmit}>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Ask about flights or type 'Agent'..."
      />
      <button type="submit" aria-label="Send message">
        <Send size={16} />
      </button>
    </form>
  );
}
