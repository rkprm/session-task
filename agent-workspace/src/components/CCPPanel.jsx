import React from "react";
import { Headphones, LogIn, ExternalLink } from "lucide-react";
import { CONNECT_CONFIG } from "../config/connectConfig";

export default function CCPPanel({ ccpRef, agentProfile }) {
  const isLoggedIn = agentProfile?.name && agentProfile.name !== "Not Logged In";

  const openLoginWindow = () => {
    const loginUrl = CONNECT_CONFIG.CCP_URL.replace("/ccp-v2/", "/login");
    window.open(loginUrl, "AmazonConnectLogin", "width=460,height=660");
  };

  return (
    <aside className="ccp-dock">
      <div className="ccp-dock-header">
        <div className="ccp-title">
          <Headphones size={18} className="ccp-icon" />
          <div>
            <strong>Contact Control Panel</strong>
            <span className="ccp-sub">Amazon Connect Softphone</span>
          </div>
        </div>

        <button className="ccp-login-btn" onClick={openLoginWindow} title="Open Connect Login">
          {isLoggedIn ? <ExternalLink size={14} /> : <LogIn size={14} />}
          <span>{isLoggedIn ? "Popout" : "Sign In"}</span>
        </button>
      </div>

      {/* Amazon Connect CCP Iframe Mount */}
      <div ref={ccpRef} className="ccp-iframe-container" />
    </aside>
  );
}
