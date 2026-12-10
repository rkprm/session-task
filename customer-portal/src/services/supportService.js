import "amazon-connect-chatjs";
import { APP_CONFIG } from "../config/appConfig";
import {
  ConsoleLogger,
  DefaultDeviceController,
  DefaultMeetingSession,
  LogLevel,
  MeetingSessionConfiguration,
} from "amazon-chime-sdk-js";

let activeChatSession = null;
let isConnecting = false;

let rtcSession = null;
let rtcDeviceController = null;
let localMicStream = null;

let lastEndedContactId = null;
let activeCallEndedCallback = null;

const clearConnectStorage = () => {
  Object.keys(sessionStorage).forEach((key) => {
    if (
      key.toLowerCase().includes("connect") ||
      key.toLowerCase().includes("chat")
    ) {
      sessionStorage.removeItem(key);
    }
  });
};

const stopLocalMicStream = () => {
  if (localMicStream) {
    localMicStream.getTracks().forEach((track) => track.stop());
    localMicStream = null;
  }
};

const clearRemoteAudio = () => {
  const remoteAudio = document.getElementById("connect-remote-audio");

  if (remoteAudio) {
    remoteAudio.pause();
    remoteAudio.srcObject = null;
  }
};

const stopChatTransportForEscalation = (session) => {
  if (!session) return;

  try {
    session.controller?.connectionHelper?.end?.();
    session.controller?.websocketManager?.close?.();
  } catch (err) {
    console.warn("Chat cleanup:", err);
  }
};

export const supportService = {
  endVoiceCall(isUserInitiated = true) {
    if (isUserInitiated) {
      activeCallEndedCallback = null;
    }

    const sessionToStop = rtcSession;
    rtcSession = null;

    if (sessionToStop) {
      try {
        sessionToStop.audioVideo?.stop?.();
      } catch (err) {
        console.error("WebRTC cleanup:", err);
      }
    }

    if (rtcDeviceController) {
      try {
        rtcDeviceController.destroy?.();
      } catch (err) {
        console.warn("Device cleanup:", err);
      }

      rtcDeviceController = null;
    }

    stopLocalMicStream();
    clearRemoteAudio();
  },

  toggleMute(shouldMute) {
    if (!rtcSession?.audioVideo) return false;

    if (shouldMute) {
      rtcSession.audioVideo.realtimeMuteLocalAudio();
    } else {
      rtcSession.audioVideo.realtimeUnmuteLocalAudio();
    }

    return shouldMute;
  },

  async resetAllSessions() {
    this.endVoiceCall();

    if (activeChatSession) {
      const sessionToClose = activeChatSession;
      activeChatSession = null;

      try {
        await sessionToClose.disconnectParticipant();
      } catch (err) {
        console.warn("Chat cleanup:", err);
      }
    }

    clearConnectStorage();
  },

  async startChatSession(
    passengerContext,
    onMessageCallback,
    onVoiceTriggerCallback,
  ) {
    if (isConnecting) return null;

    isConnecting = true;

    try {
      await this.resetAllSessions();

      const safeAttributes = {
        ...passengerContext,
        DirectEscalation: "false",
      };

      const res = await fetch(`${APP_CONFIG.API_BASE_URL}/start-chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attributes: safeAttributes }),
      });

      const data = await res.json();

      if (!res.ok || !data.participantToken) {
        console.error("Start chat failed:", data);

        onMessageCallback?.({
          sender: "bot",
          text: `⚠️ Connection Error: ${
            data.error || "Could not start chat session."
          }`,
          options: [],
        });

        return null;
      }

      const session = window.connect.ChatSession.create({
        chatDetails: {
          contactId: data.contactId,
          participantId: data.participantId,
          participantToken: data.participantToken,
        },
        type: "CUSTOMER",
        options: {
          region: "us-east-1",
        },
        disableCSM: true,
      });

      if (!session) {
        throw new Error("Unable to create chat session.");
      }

      activeChatSession = session;

      const currentContactId = data.contactId;
      const sessionStartTime = Date.now();

      session.onMessage((event) => {
        if (activeChatSession !== session) return;

        const { data: msgData } = event;

        if (
          msgData.Type === "MESSAGE" &&
          msgData.ParticipantRole !== "CUSTOMER"
        ) {
          if (msgData.Content.includes("ESCALATE_TO_VOICE_TRIGGER")) {
            const msgTime = msgData.AbsoluteTime
              ? new Date(msgData.AbsoluteTime).getTime()
              : Date.now();

            if (msgTime >= sessionStartTime - 1000) {
              lastEndedContactId = currentContactId;
              onVoiceTriggerCallback?.();
            }

            return;
          }

          let quickOptions = [];

          if (msgData.Content.includes("How would you prefer to connect")) {
            quickOptions = ["Continue via Chat", "Start Voice Call"];
          } else if (msgData.Content.includes("How can I help you")) {
            quickOptions = [
              "Check flight status",
              "Baggage allowance",
              "Change seat",
              "Talk to agent",
            ];
          }

          onMessageCallback?.({
            sender: "bot",
            text: msgData.Content,
            options: quickOptions,
          });
        }

        if (
          msgData.Type === "EVENT" &&
          lastEndedContactId !== currentContactId &&
          (msgData.ContentType?.includes("participant.left") ||
            msgData.ContentType?.includes("chat.ended"))
        ) {
          lastEndedContactId = currentContactId;
          activeChatSession = null;

          stopChatTransportForEscalation(session);
          clearConnectStorage();

          onMessageCallback?.({
            sender: "system",
            text: "The agent has ended the chat session.",
            options: ["Start New Chat"],
            isEnded: true,
          });
        }
      });

      await session.connect();

      console.log("Chat connected:", currentContactId);

      return { contactId: currentContactId };
    } catch (err) {
      console.error("Chat connection failed:", err);

      onMessageCallback?.({
        sender: "bot",
        text: `⚠️ Error connecting to chat: ${
          err.message || "Connection failed"
        }`,
        options: [],
      });

      return null;
    } finally {
      isConnecting = false;
    }
  },

  async sendMessageToLex(text) {
    if (!activeChatSession) {
      return {
        text: "⚠️ Chat session is not connected. Click 'Start New Chat' below.",
        options: ["Start New Chat"],
      };
    }

    await activeChatSession.sendMessage({
      contentType: "text/plain",
      message: text,
    });

    return null;
  },

  async startVoiceEscalation(passengerContext, onCallEndedCallback) {
    try {
      if (activeChatSession) {
        const oldSession = activeChatSession;
        activeChatSession = null;

        stopChatTransportForEscalation(oldSession);
        clearConnectStorage();
      }

      this.endVoiceCall();

      const res = await fetch(`${APP_CONFIG.API_BASE_URL}/start-webrtc`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attributes: {
            ...passengerContext,
            DirectEscalation: "true",
          },
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.connectionData) {
        throw new Error(data.error || "Failed to start voice call.");
      }

      const { Meeting, Attendee } = data.connectionData;

      const logger = new ConsoleLogger("ConnectWebRTC", LogLevel.WARN);
      const deviceController = new DefaultDeviceController(logger);

      const configuration = new MeetingSessionConfiguration(Meeting, Attendee);

      const meetingSession = new DefaultMeetingSession(
        configuration,
        logger,
        deviceController,
      );

      rtcSession = meetingSession;
      rtcDeviceController = deviceController;

      try {
        localMicStream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });

        await meetingSession.audioVideo.startAudioInput(localMicStream);
      } catch (micErr) {
        console.warn("Microphone access failed:", micErr);

        throw new Error(
          `Could not access microphone: ${
            micErr.message || "Permission denied"
          }`,
        );
      }

      let remoteAudio = document.getElementById("connect-remote-audio");

      if (!remoteAudio) {
        remoteAudio = document.createElement("audio");
        remoteAudio.id = "connect-remote-audio";
        remoteAudio.autoplay = true;
        remoteAudio.playsInline = true;
        document.body.appendChild(remoteAudio);
      }

      remoteAudio.autoplay = true;
      remoteAudio.playsInline = true;

      await meetingSession.audioVideo.bindAudioElement(remoteAudio);

      activeCallEndedCallback = onCallEndedCallback || null;

      meetingSession.audioVideo.addObserver({
        audioVideoDidStart: () => {
          console.log("Voice call connected.");
        },

        audioVideoDidStop: (sessionStatus) => {
          console.log("Voice call ended:", sessionStatus?.statusCode?.());

          if (rtcSession !== meetingSession) return;

          const callback = activeCallEndedCallback;
          activeCallEndedCallback = null;

          rtcSession = null;

          this.endVoiceCall(false);

          callback?.();
        },
      });

      meetingSession.audioVideo.start();

      return {
        success: true,
        message: "📞 Connected via Voice! Speaking with AeroVista Support...",
      };
    } catch (err) {
      console.error("Voice escalation failed:", err);

      activeCallEndedCallback = null;
      this.endVoiceCall();

      return {
        success: false,
        message: `⚠️ Voice Escalation Error: ${err.message || "Unknown error"}`,
      };
    }
  },
};
