import { doc, onSnapshot } from "firebase/firestore";
import React, { useContext, useEffect, useState } from "react";
import { db } from "../../firebase";
import { FirebaseAuthContext } from "../../context/firebaseAuthContext";
import { ChatContext } from "../../context/chatContext";
import { avatarOf } from "../../utils/images";

// Newest first. A chat whose server timestamp hasn't arrived yet (it was just
// updated on this device) counts as the newest.
const byDate = (a, b) =>
  (b[1].date?.toMillis?.() ?? Infinity) - (a[1].date?.toMillis?.() ?? Infinity);

const Chats = () => {
  const [chats, setChats] = useState({});

  const { firebaseCurrentUser } = useContext(FirebaseAuthContext);
  const { dispatch } = useContext(ChatContext);

  const uid = firebaseCurrentUser?.uid;

  // The listener is removed when the user changes or the page closes.
  useEffect(() => {
    if (!uid) return undefined;

    const unsub = onSnapshot(
      doc(db, "userChats", uid),
      (snap) => setChats(snap.data() || {}),
      (err) => console.error("Couldn't load chats:", err)
    );
    return unsub;
  }, [uid]);

  const handleSelect = (u) => {
    dispatch({ type: "CHANGE_USER", payload: u });
  };

  return (
    <div className="chats">
      {Object.entries(chats)
        .filter(([, chat]) => chat.userInfo)
        .sort(byDate)
        .map(([chatId, chat]) => (
          <div
            className="userChat"
            key={chatId}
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
