# AeroVista Airlines — Omnichannel Support Platform (Amazon Connect + Lex V2)

An end-to-end omnichannel customer support solution built on **Amazon Connect**, **Amazon Lex V2**, **AWS Lambda**, and **Amazon DynamoDB**, featuring two standalone React applications:

1. **Customer Portal (`customer-portal/`):** Airline booking hero page with an interactive Hilton-style concierge chat widget, quick-reply action pills, self-service flight/baggage/seat management, and one-click WebRTC voice escalation.
2. **Agent Workspace (`agent-workspace/`):** Enterprise agent desktop with an embedded right-docked Amazon Connect Contact Control Panel (CCP), SSO/agent login support, and real-time passenger manifest cards populated from DynamoDB.

---

## Architecture Overview

```text
┌─────────────────────────────┐         ┌─────────────────────────────┐
│   Customer Portal (React)   │         │   Agent Workspace (React)   │
│  • Airline Hero & PNR Input │         │  • Docked Amazon Connect CCP│
│  • Custom ChatJS Widget     │         │  • Live Passenger Manifest  │
│  • Chime WebRTC Voice Call  │         │  • VIP/General Queue Routing│
└──────────────┬──────────────┘         └──────────────▲──────────────┘
               │ HTTPS (POST /start-chat, /start-webrtc)               │
               ▼                                                       │
┌─────────────────────────────┐                                        │
│   Contact Initiator Lambda  │                                        │
│  • StartChatContact         │                                        │
│  • StartWebRTCContact       │                                        │
└──────────────┬──────────────┘                                        │
               │                                                       │
               ▼                                                       │
┌──────────────────────────────────────────────────────────────────────┴──┐
│                 Amazon Connect Unified Flow (rk_Airline_Flow)            │
│  1. Fetch & Store Passenger Profile via Lambda                          │
│  2. Check DirectEscalation == "true" (Bypass Lex on Voice Escalation)   │
│  3. Amazon Lex V2 Bot (AeroVistaSupportBot) -> Chat vs. Voice Choice    │
│  4. Dynamic Queue Routing (Platinum Elite -> VIP Queue | Others -> Gen) │
└──────────────┬──────────────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────┐         ┌─────────────────────────────┐
│   Booking Handler Lambda    │◄───────►│   Amazon DynamoDB           │
│  • CheckFlightStatus        │         │  Table: rk_flight_bookings  │
│  • BaggageAllowance         │         │  PK: bookingPNR             │
│  • ChangeSeat (Live Update) │         └─────────────────────────────┘
└─────────────────────────────┘
```

---

## Project Structure

```text
├── customer-portal/                  # Customer-facing Airline Website + Chat/WebRTC Widget
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── HeroSection.jsx
│   │   │   └── chat/
│   │   │       ├── ChatWidget.jsx
│   │   │       ├── ChatHeader.jsx
│   │   │       ├── ChatMessageList.jsx
│   │   │       └── ChatInput.jsx
│   │   ├── config/
│   │   │   └── appConfig.js
│   │   ├── hooks/
│   │   │   └── useSupportChat.js
│   │   ├── services/
│   │   │   └── supportService.js     # Amazon Connect ChatJS + Chime SDK WebRTC logic
│   │   ├── App.jsx
│   │   └── App.css
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
└── agent-workspace/                  # Agent-facing CCP + Customer Context Desktop
    ├── src/
    │   ├── components/
    │   │   ├── CCPPanel.jsx
    │   │   ├── WorkspaceHeader.jsx
    │   │   ├── PassengerCard.jsx
    │   │   └── EmptyQueueState.jsx
    │   ├── config/
    │   │   └── connectConfig.js
    │   ├── hooks/
    │   │   └── useConnectCCP.js      # Amazon Connect Streams API integration
    │   ├── App.jsx
    │   └── App.css
    ├── .env.example
    ├── package.json
    └── vite.config.js
```

---

## Local Development Setup

### Prerequisites
- **Node.js** v18+ and **npm**
- An active **Amazon Connect** instance with `http://localhost:5173` and `http://localhost:5174` whitelisted under **Approved origins**
- Browser microphone access enabled for WebRTC voice testing

### 1. Run the Agent Workspace
```bash
cd agent-workspace
cp .env.example .env
# Edit .env and set VITE_CONNECT_CCP_URL to your Amazon Connect CCP URL
npm install
npm run dev
# Opens at http://localhost:5173
```
1. Open `http://localhost:5173` and sign in using the right-hand CCP panel (or click **Sign In** in the CCP header).
2. Set your agent status to **Available**.

### 2. Run the Customer Portal
Open a second terminal window:
```bash
cd customer-portal
cp .env.example .env
# Edit .env and set VITE_API_BASE_URL to your Lambda Function URL / API Gateway endpoint
npm install
npm run dev
# Opens at http://localhost:5174 (or 5173 if Agent Workspace is stopped)
```
1. Enter a test PNR (e.g., `AV892X` for Platinum Elite VIP or `AV550K` for Gold) and click **Manage Trip** or **AeroVista Support**.
2. Test self-service intents (`Check flight status`, `Baggage allowance`, `Change seat`) or escalate via **Talk to agent** (`Continue via Chat` / `Start Voice Call`) or the header **Call Agent** button.

---

## AWS Backend Resources (`us-east-1`)

| Resource | Name / Identifier | Purpose |
| :--- | :--- | :--- |
| **Amazon Connect Instance** | `10cbce69-375a-4650-b14c-9b53be745e5a` | Handles Chat & WebRTC Voice routing |
| **Unified Contact Flow** | `rk_Airline_Flow` (`0006b756-f71f-4646-a7d5-21eae1bfe485`) | Single flow serving both Chat and Voice escalations |
| **Amazon Lex V2 Bot** | `AeroVistaSupportBot` (Alias: `Prod`) | Intent recognition (`CheckFlightStatus`, `BaggageAllowance`, `ChangeSeat`, `EscalateToAgent`) |
| **DynamoDB Table** | `rk_flight_bookings` | Stores passenger loyalty tiers, flight statuses, gates, and seat numbers |
| **Initiator Lambda** | Contact Initiator Function | Exposes `/start-chat` and `/start-webrtc` endpoints |
| **Booking Lambda** | DynamoDB + Lex Fulfillment Function | Reads/updates `rk_flight_bookings` for Lex and Connect |

---

## DevOps Deployment Guide (S3 + CloudFront)

> **Important:** Do not deploy externally without coordinating with the DevOps team. Infrastructure provisioning must be managed via **Terraform**, **AWS CDK**, or **CloudFormation**.

### 1. Static Build Commands
Both applications compile into standalone static bundles (`dist/`):
```bash
# Customer Portal Build
cd customer-portal
npm ci && npm run build

# Agent Workspace Build
cd agent-workspace
npm ci && npm run build
```

### 2. S3 & CloudFront Configuration
- **Hosting:** Provision two private **Amazon S3** buckets fronted by **Amazon CloudFront** using **Origin Access Control (OAC)**.
- **SPA Routing:** Configure CloudFront Custom Error Responses for HTTP `403` and `404` to return `/index.html` with status `200 OK`.
- **Environment Variables (Build-Time):**
  - `customer-portal`: `VITE_API_BASE_URL`, `VITE_AWS_REGION=us-east-1`
  - `agent-workspace`: `VITE_CONNECT_CCP_URL`, `VITE_ENABLE_LOCAL_SIMULATOR=false`

### 3. Post-Deployment Checklist
1. **Amazon Connect Approved Origins:** Add both generated CloudFront HTTPS URLs to **Amazon Connect Console → Approved origins**.
2. **CORS Policy:** Restrict `Access-Control-Allow-Origin` on the Contact Initiator Lambda Function URL / API Gateway to the deployed Customer Portal CloudFront domain.
