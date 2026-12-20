import React, { useContext, useEffect, useRef, useState } from "react";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import Search from "../../components/chat/Search";
import Chats from "../../components/chat/Chats";
import Chat from "../../components/chat/Chat";
import ChatDetails from "../../components/chat/ChatDetails";
import { ChatContext } from "../../context/chatContext";
import { useMessages } from "../../utils/chatMessages";
import { useChatPerson } from "../../utils/profiles";
import "./chatMessage.scss";

// Where the details fit beside the conversation (see chatMessage.scss).
const roomForDetails = () => window.matchMedia("(min-width: 1200px)").matches;

// Messages: your chats on the left, the open conversation in the middle, and
// details about the other person on the right. Phones show the list or the
// conversation ("open" while one is picked).
const ChatMessage = () => {
  const { data } = useContext(ChatContext);
  const { messages, error } = useMessages(data.chatId);
  const person = useChatPerson(data.chatId ? data.user : null);

  // The details start open where they fit beside the conversation. On
  // smaller screens they cover it, so they start closed, and close again
  // when another chat is picked.
  const [detailsOpen, setDetailsOpen] = useState(roomForDetails);
  const infoButton = useRef();
  useEffect(() => {
    if (!roomForDetails()) setDetailsOpen(false);
  }, [data.chatId]);

  const closeDetails = () => {
    setDetailsOpen(false);
    infoButton.current?.focus();
  };

  return (
    <div className={`chathome${data.chatId ? " open" : ""}${data.chatId && detailsOpen ? " withDetails" : ""}`}>
      <section className="chatList" aria-label="Your chats">
        <h1>Messages</h1>
        <Search />
        <Chats />
      </section>
      {data.chatId ? (
        <>
          <Chat
            key={data.chatId}
            person={person}
            messages={messages}
            error={error}
            detailsOpen={detailsOpen}
            onToggleDetails={() => setDetailsOpen((open) => !open)}
            infoRef={infoButton}
          />
          {detailsOpen && <ChatDetails person={person} messages={messages} onClose={closeDetails} />}
        </>
      ) : (
        <section className="chat none">
          <span className="icon">
            <ChatBubbleOutlineRoundedIcon />
          </span>
          <h2>Your messages</h2>
          <p>Pick a chat, or find someone by username to start one.</p>
        </section>
      )}
    </div>
  );
};

export default ChatMessage;
