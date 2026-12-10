import React from "react";
import ChatHeader from "./ChatHeader";
import ChatMessageList from "./ChatMessageList";
import ChatInput from "./ChatInput";

export default function ChatWidget({
  messages,
  isCallActive,
  isMuted,
  onClose,
  onSend,
  onEscalateCall,
  onToggleMute,
  onEndCall,
}) {
  return (
    <div className="chat-widget">
      <ChatHeader
        isCallActive={isCallActive}
        isMuted={isMuted}
        onEscalateCall={onEscalateCall}
        onToggleMute={onToggleMute}
        onEndCall={onEndCall}
        onClose={onClose}
      />
      <ChatMessageList messages={messages} onSelectOption={onSend} />
      <ChatInput onSend={onSend} />
    </div>
  );
}
