import React, { useContext } from "react";
import SideBar from "../../components/chat/SideBar";
import Chat from "../../components/chat/Chat";
import { ChatContext } from "../../context/chatContext";
import "./chatMessage.scss";

const ChatMessage = () => {
  const { data } = useContext(ChatContext);

  // "open" while a conversation is picked: phones then show it instead of
  // the list.
  return (
    <div className="chathome">
      <div className={`container ${data.chatId ? "open" : ""}`}>
        <SideBar />
        <Chat />
      </div>
    </div>
  );
};

export default ChatMessage;
