import React from "react";
import {
  PhoneIncoming,
  MessageCircle,
  PlaneTakeoff,
  Award,
  Hash,
  Armchair,
  AlertCircle,
  XCircle,
} from "lucide-react";

export default function PassengerCard({ contact, onEndSimulation }) {
  const isLocalMock = contact.contactId.startsWith("local-");
  const isVoice = contact.channel === "VOICE";

  return (
    <div className="manifest-card">
      {/* Top Banner */}
      <div className="manifest-banner">
        <div>
          <span className="eyebrow">ACTIVE PASSENGER RECORD</span>
          <h2>{contact.customerName}</h2>
          <div className="tier-pill">
            <Award size={14} /> {contact.loyaltyTier}
          </div>
        </div>

        <div className="manifest-actions">
          <span className={`channel-pill ${isVoice ? "voice" : "chat"}`}>
            {isVoice ? (
              <PhoneIncoming size={15} />
            ) : (
              <MessageCircle size={15} />
            )}
            {contact.channel} CONTACT
          </span>

          {isLocalMock && (
            <button className="end-test-btn" onClick={onEndSimulation}>
              <XCircle size={15} /> End Test
            </button>
          )}
        </div>
      </div>

      {/* Flight Strip */}
      <div className="flight-strip">
        <div className="flight-route">
          <PlaneTakeoff size={22} className="route-icon" />
          <div>
            <span className="strip-label">FLIGHT & ROUTE</span>
            <div className="strip-main">
              {contact.flightNumber} • <span>{contact.route}</span>
            </div>
          </div>
        </div>

        <div className="flight-status-tag">
          <AlertCircle size={15} />
          <span>{contact.flightStatus || "On Time"}</span>
        </div>
      </div>

      {/* Attribute Grid */}
      <div className="details-grid">
        <div className="detail-tile">
          <div className="tile-head">
            <Hash size={14} /> BOOKING PNR
          </div>
          <div className="tile-value mono">{contact.bookingPNR}</div>
        </div>

        <div className="detail-tile">
          <div className="tile-head">
            <Armchair size={14} /> ASSIGNED SEAT
          </div>
          <div className="tile-value">{contact.seatNumber || "2A"}</div>
        </div>

        <div className="detail-tile">
          <div className="tile-head">ROUTING SOURCE</div>
          <div className="tile-value">
            {contact.directEscalation === "true"
              ? "Bot → Voice Escalation"
              : "Unified Queue"}
          </div>
        </div>
      </div>

      {/* Agent Quick Notes Area */}
      <div className="agent-notes-box">
        <label>Agent Interaction Notes (Local Scratchpad)</label>
        <textarea
          rows={3}
          placeholder="Type passenger rebooking details, meal preferences, or resolution notes..."
        />
      </div>
    </div>
  );
}
