import { useState } from "react";
import { supportService } from "../services/supportService";

export function useSupportChat(passengerContext, setPassengerContext) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isCallActive, setIsCallActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const appendMessage = (msg) => {
    setMessages((prev) => [...prev, msg]);
  };

  const triggerVoiceCall = async () => {
    setIsCallActive(true);
    setIsMuted(false);
    setInitialized(false);

    const res = await supportService.startVoiceEscalation(
      { ...passengerContext, DirectEscalation: "true" },
      () => {
        setIsCallActive(false);
        setIsMuted(false);
        appendMessage({
          sender: "system",
          text: "Voice call ended.",
          options: ["Start New Chat"],
        });
      },
    );
    appendMessage({ sender: "bot", text: res.message, options: [] });
  };

  const handleToggleMute = () => {
    const nextMute = !isMuted;
    supportService.toggleMute(nextMute);
    setIsMuted(nextMute);
  };

  const handleEndCall = () => {
    supportService.endVoiceCall();
    setIsCallActive(false);
    setIsMuted(false);
    setInitialized(false);
    appendMessage({
      sender: "system",
      text: "You ended the voice call.",
      options: ["Start New Chat"],
    });
  };

  const openChat = async (forceNew) => {
    setIsOpen(true);
    const shouldForce = forceNew === true;

    if (!initialized || shouldForce) {
      setInitialized(true);
      setIsCallActive(false);

      const cleanAttributes = {
        ...passengerContext,
        DirectEscalation: "false",
      };
      setPassengerContext(cleanAttributes);

      await supportService.startChatSession(
        cleanAttributes,
        (incomingMsg) => {
          if (incomingMsg.isEnded) {
            setInitialized(false);
          }
          appendMessage(incomingMsg);
        },
        () => triggerVoiceCall(),
      );
    }
  };

  const sendUserMessage = async (text) => {
    if (!text.trim()) return;

    if (text === "Start New Chat") {
      setMessages([]);
      await openChat(true);
      return;
    }

    appendMessage({ sender: "user", text, options: [] });

    const response = await supportService.sendMessageToLex(text);
    if (response) {
      appendMessage({
        sender: "bot",
        text: response.text,
        options: response.options || [],
      });
    }
  };

  return {
    isOpen,
    setIsOpen,
    openChat,
    messages,
    sendUserMessage,
    triggerVoiceCall,
    isCallActive,
    isMuted,
    handleToggleMute,
    handleEndCall,
  };
}
