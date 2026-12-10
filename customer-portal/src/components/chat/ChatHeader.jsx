
import React from "react";
import {
  PhoneCall,
  PhoneOff,
  Mic,
  MicOff,
  X,
} from "lucide-react";

export default function ChatHeader({
  isCallActive,
  isMuted,
  onEscalateCall,
  onToggleMute,
  onEndCall,
  onClose,
}) {
  return (
    <div className="chat-header">
      <div>
        <strong>AeroVista Concierge</strong>

        <span className="status-text">
          {isCallActive
            ? "🔴 Live Voice Call"
            : "🟢 Online • Lex & Connect"}
        </span>
      </div>

      <div className="header-actions">
        {!isCallActive ? (
          <button
            type="button"
            className="call-btn"
            onClick={onEscalateCall}
            title="Call Agent"
          >
            <PhoneCall size={14} />
            Call Agent
          </button>
        ) : (
          <>
            <button
              type="button"
              className="call-btn"
              style={{ background: "#334155" }}
              onClick={onToggleMute}
              title={isMuted ? "Unmute microphone" : "Mute microphone"}
            >
              {isMuted ? (
                <MicOff size={14} />
              ) : (
                <Mic size={14} />
              )}

              {isMuted ? "Unmute" : "Mute"}
            </button>

            <button
              type="button"
              className="call-btn"
              onClick={onEndCall}
              title="End voice call"
            >
              <PhoneOff size={14} />
              End
            </button>
          </>
        )}

        <button
          type="button"
          className="close-btn"
          onClick={onClose}
          aria-label="Close chat"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}
