import React from "react";
import { useConnectCCP } from "./hooks/useConnectCCP";
import { CONNECT_CONFIG } from "./config/connectConfig";
import CCPPanel from "./components/CCPPanel";
import WorkspaceHeader from "./components/WorkspaceHeader";
import PassengerCard from "./components/PassangerCard.jsx";
import EmptyQueueState from "./components/EmptyQueueState.jsx";
import "./App.css";

export default function App() {
  const { ccpRef, agentProfile, activeContact, simulateIncomingContact, clearContact } =
    useConnectCCP();

  return (
    <div className="agent-shell">
      {/* Left Main Area: Airline Console & Passenger Context */}
      <main className="main-console">
        <WorkspaceHeader
          agentProfile={agentProfile}
          showSimulator={CONNECT_CONFIG.ENABLE_LOCAL_SIMULATOR}
          onSimulate={simulateIncomingContact}
        />

        <div className="console-content">
          {activeContact ? (
            <PassengerCard contact={activeContact} onEndSimulation={clearContact} />
          ) : (
            <EmptyQueueState agentProfile={agentProfile} />
          )}
        </div>
      </main>

      {/* Right Docked Panel: Sleek Embedded Amazon Connect CCP */}
      <CCPPanel ccpRef={ccpRef} agentProfile={agentProfile} />
    </div>
  );
}
