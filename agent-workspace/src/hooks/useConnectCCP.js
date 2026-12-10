import { useEffect, useRef, useState } from "react";
import "amazon-connect-streams";
import { CONNECT_CONFIG } from "../config/connectConfig";

export function useConnectCCP() {
  const ccpRef = useRef(null);
  const initialized = useRef(false);

  const [agentProfile, setAgentProfile] = useState({ name: "Not Logged In", status: "Offline" });
  const [activeContact, setActiveContact] = useState(null);

  useEffect(() => {
    if (initialized.current || !ccpRef.current) return;
    initialized.current = true;

    try {
      window.connect.core.initCCP(ccpRef.current, {
        ccpUrl: CONNECT_CONFIG.CCP_URL,
        loginPopup: true,
        loginPopupAutoClose: true,
        softphone: { allowFramedSoftphone: true },
      });

      window.connect.agent((agent) => {
        setAgentProfile({ name: agent.getName(), status: agent.getState().name });
        agent.onStateChange((state) => {
          setAgentProfile((prev) => ({ ...prev, status: state.newState }));
        });
      });

      window.connect.contact((contact) => {
        contact.onConnected(() => {
          const attrs = contact.getAttributes();
          const getAttr = (k, def = "N/A") => (attrs[k] ? attrs[k].value : def);

          setActiveContact({
            contactId: contact.getContactId(),
            channel: contact.getType().toUpperCase(),
            customerName: getAttr("CustomerName", "Rohan Mehta"),
            loyaltyTier: getAttr("LoyaltyTier", "Platinum Elite"),
            bookingPNR: getAttr("BookingPNR", "AV892X"),
            flightNumber: getAttr("FlightNumber", "AV-104"),
            route: getAttr("Route", "DEL → LHR"),
            directEscalation: getAttr("DirectEscalation", "false"),
          });
        });

        contact.onEnded(() => setActiveContact(null));
      });
    } catch (err) {
      console.warn("CCP waiting for valid Connect Instance URL:", err.message);
    }
  }, []);

  // Local test helper to simulate receiving a Chat or Voice contact on localhost
  const simulateIncomingContact = (channel = "CHAT") => {
    setActiveContact({
      contactId: `local-${channel.toLowerCase()}-${Date.now()}`,
      channel,
      customerName: "Rohan Mehta",
      loyaltyTier: "Platinum Elite",
      bookingPNR: "AV892X",
      flightNumber: "AV-104",
      route: "DEL → LHR",
      directEscalation: channel === "VOICE" ? "true" : "false",
    });
  };

  return {
    ccpRef,
    agentProfile,
    activeContact,
    simulateIncomingContact,
    clearContact: () => setActiveContact(null),
  };
}
