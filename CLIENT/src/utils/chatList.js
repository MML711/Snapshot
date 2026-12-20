import { useContext, useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { FirebaseAuthContext } from "../context/firebaseAuthContext";

// The line under a chat in a list: the last message, with "You: " when you
// sent it. (Older chats didn't record the sender, so they show no prefix.)
export const lastMessageText = (lastMessage, uid) => {
  if (!lastMessage?.text) return "No messages yet";
  return (lastMessage.senderId === uid ? "You: " : "") + lastMessage.text;
};

// Newest first. A chat whose server timestamp hasn't arrived yet (it was just
// updated on this device) counts as the newest.
const byDate = (a, b) =>
  (b.date?.toMillis?.() ?? Infinity) - (a.date?.toMillis?.() ?? Infinity);

// The logged-in person's chats, live from Firestore, newest first. Each has
// its chatId, the other person (userInfo: uid, username as displayName,
// photoURL), the lastMessage and its date. `chats` is null until loaded.
// The listener is removed when the user changes or the page closes.
export const useChatList = () => {
  const [chats, setChats] = useState(null);
  const [error, setError] = useState(false);

  const { firebaseCurrentUser } = useContext(FirebaseAuthContext);
  const uid = firebaseCurrentUser?.uid;

  useEffect(() => {
    if (!uid) return undefined;

    return onSnapshot(
      doc(db, "userChats", uid),
      (snap) => {
        setError(false);
        setChats(
          Object.entries(snap.data() || {})
            .filter(([, chat]) => chat.userInfo)
            .map(([chatId, chat]) => ({ chatId, ...chat }))
            .sort(byDate)
        );
      },
      (err) => {
        console.error("Couldn't load chats:", err);
        setError(true);
      }
    );
  }, [uid]);

  return { chats, error };
};
