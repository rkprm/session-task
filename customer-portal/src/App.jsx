import React, { useState } from "react";
import { MessageSquare } from "lucide-react";
import { APP_CONFIG } from "./config/appConfig";
import { useSupportChat } from "./hooks/useSupportChat";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import ChatWidget from "./components/chat/ChatWidget";
import "./App.css";

export default function App() {
  const [passengerContext, setPassengerContext] = useState(
    APP_CONFIG.DEFAULT_PASSENGER,
  );
  const chat = useSupportChat(passengerContext, setPassengerContext);

  return (
    <div className="page-wrapper">
      <Navbar />
      <HeroSection
        passengerContext={passengerContext}
        setPassengerContext={setPassengerContext}
        onManageTrip={() => chat.openChat()}
      />

      {!chat.isOpen ? (
        <button
          type="button"
          className="chat-launcher"
          onClick={() => chat.openChat()}
        >
          <MessageSquare size={20} /> AeroVista Support
        </button>
      ) : (
        <ChatWidget
          messages={chat.messages}
          isCallActive={chat.isCallActive}
          isMuted={chat.isMuted}
          onClose={() => chat.setIsOpen(false)}
          onSend={chat.sendUserMessage}
          onEscalateCall={chat.triggerVoiceCall}
          onToggleMute={chat.handleToggleMute}
          onEndCall={chat.handleEndCall}
        />
      )}
    </div>
  );
}
