import React from "react";
import { UserCheck, MessageSquare, PhoneCall } from "lucide-react";

export default function WorkspaceHeader({ agentProfile, showSimulator, onSimulate }) {
  return (
    <header className="workspace-header">
      <div>
        <h1>Agent Support Console</h1>
        <p>Unified Chat & Voice Queue Workspace</p>
      </div>

      <div className="header-right">
        {showSimulator && (
          <div className="sim-controls">
            <button className="sim-btn chat" onClick={() => onSimulate("CHAT")}>
              <MessageSquare size={14} /> Test Chat
            </button>
            <button className="sim-btn voice" onClick={() => onSimulate("VOICE")}>
              <PhoneCall size={14} /> Test Voice
            </button>
          </div>
        )}

        <div className="agent-badge">
          <UserCheck size={16} />
          <span>
            {agentProfile.name} ({agentProfile.status})
          </span>
        </div>
      </div>
    </header>
  );
}
