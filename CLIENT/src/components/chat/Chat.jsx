import React, { useContext } from "react";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Messages from "./Messages";
import Input from "./Input";
import { ChatContext } from "../../context/chatContext";

const Chat = () => {
  const { data, dispatch } = useContext(ChatContext);

  return (
    <div className="chat">
      <div className="chatInfo">
        {/* Shown on phones only, where the conversation replaces the list. */}
        <button
          className="back"
          onClick={() => dispatch({ type: "RESET" })}
          aria-label="Back to your chats"
          title="Back to your chats"
        >
          <ArrowBackIcon />
        </button>
        <span>{data.user?.displayName}</span>
      </div>
      <Messages />
      <Input />
    </div>
  );
};

export default Chat;
