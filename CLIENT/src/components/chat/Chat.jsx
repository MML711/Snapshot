import React, { useContext } from "react";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import InfoRoundedIcon from "@mui/icons-material/InfoRounded";
import Messages from "./Messages";
import Input from "./Input";
import { ChatContext } from "../../context/chatContext";

// The open conversation: who it's with, the messages, and the box to write
// in. The info button shows or hides the details beside it.
const Chat = ({ person, messages, error, detailsOpen, onToggleDetails, infoRef }) => {
  const { dispatch } = useContext(ChatContext);

  return (
    <section className="chat" aria-label={`Chat with ${person.name}`}>
      <header className="chatInfo">
        {/* Shown on phones only, where the conversation replaces the list. */}
        <button
          className="back"
          onClick={() => dispatch({ type: "RESET" })}
          aria-label="Back to your chats"
          title="Back to your chats"
        >
          <ArrowBackRoundedIcon />
        </button>
        <img className="avatar" src={person.picture} alt="" />
        <div className="names">
          <h2 className="name">{person.name}</h2>
          <span className="username">@{person.username}</span>
        </div>
        <button
          ref={infoRef}
          className={`info${detailsOpen ? " on" : ""}`}
          onClick={onToggleDetails}
          aria-label={`About ${person.name}`}
          aria-expanded={detailsOpen}
          aria-controls="chatDetails"
          title="About"
        >
          {detailsOpen ? <InfoRoundedIcon /> : <InfoOutlinedIcon />}
        </button>
      </header>
      <Messages person={person} messages={messages} error={error} />
      <Input person={person} />
    </section>
  );
};

export default Chat;
