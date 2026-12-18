import React, { useContext } from "react";
import { ChatContext } from "../../context/chatContext";
import { avatarOf } from "../../utils/images";
import { useChatList } from "../../utils/chatList";

const Chats = () => {
  const { chats } = useChatList();
  const { dispatch } = useContext(ChatContext);

  const handleSelect = (u) => {
    dispatch({ type: "CHANGE_USER", payload: u });
  };

  return (
    <div className="chats">
      {(chats || []).map((chat) => (
        <div
          className="userChat"
          key={chat.chatId}
          onClick={() => handleSelect(chat.userInfo)}
          tabIndex="0"
        >
          <img src={avatarOf(chat.userInfo.photoURL)} alt="" />
          <div className="userChatInfo">
            <span>{chat.userInfo.displayName}</span>
            <p>{chat.lastMessage?.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Chats;
