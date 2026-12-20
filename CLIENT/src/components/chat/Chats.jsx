import React, { useContext } from "react";
import { ChatContext } from "../../context/chatContext";
import { FirebaseAuthContext } from "../../context/firebaseAuthContext";
import { lastMessageText, useChatList } from "../../utils/chatList";
import ChatRow from "./ChatRow";

// Your chats, newest first, with the open one marked.
const Chats = () => {
  const { chats, error } = useChatList();
  const { data, dispatch } = useContext(ChatContext);
  const { firebaseCurrentUser } = useContext(FirebaseAuthContext);

  if (error) return <p className="chatsNote">Couldn't load your chats.</p>;
  if (!chats) return <p className="chatsNote">Loading...</p>;
  if (chats.length === 0) {
    return <p className="chatsNote">No chats yet. Find someone by username to start one.</p>;
  }

  return (
    <div className="chats">
      {chats.map((chat) => (
        <ChatRow
          key={chat.chatId}
          userInfo={chat.userInfo}
          line={lastMessageText(chat.lastMessage, firebaseCurrentUser?.uid)}
          date={chat.date?.toDate?.()}
          current={chat.chatId === data.chatId}
          onClick={() => dispatch({ type: "CHANGE_USER", payload: chat.userInfo })}
        />
      ))}
    </div>
  );
};

export default Chats;
