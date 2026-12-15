import React, { useContext, useEffect, useState } from "react";
import Message from "./Message";
import { ChatContext } from "../../context/chatContext";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase";

const Messages = () => {
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState(false);
  const { data } = useContext(ChatContext);

  // Listen to the open chat only. Before one is picked there's nothing to
  // listen to (the Firestore rules would refuse it anyway).
  useEffect(() => {
    setMessages([]);
    setError(false);
    if (!data.chatId) return undefined;

    const unsub = onSnapshot(
      doc(db, "chats", data.chatId),
      (snap) => setMessages(snap.exists() ? snap.data().messages : []),
      (err) => {
        console.error("Couldn't load messages:", err);
        setError(true);
      }
    );
    return unsub;
  }, [data.chatId]);

  return (
    <div className="messages">
      {!data.chatId && <p className="hint">Pick a chat, or find someone by username.</p>}
      {error && <p className="form-error">Couldn't load these messages.</p>}
      {messages.map((m) => (
        <Message message={m} key={m.id} />
      ))}
    </div>
  );
};

export default Messages;
