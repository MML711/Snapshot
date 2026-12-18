import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";

// The open chat's messages, live from Firestore, oldest first, each with
// `when` (its date as a Date). `messages` is null until loaded. Nothing is
// listened to before a chat is picked (the Firestore rules would refuse it
// anyway), and the listener is removed when the chat changes.
export const useMessages = (chatId) => {
  // Kept with the chat they belong to, so another chat's messages never
  // show, not even for the moment before the new chat loads.
  const [state, setState] = useState({ chatId: null, messages: null, error: false });

  useEffect(() => {
    if (!chatId) return undefined;

    return onSnapshot(
      doc(db, "chats", chatId),
      (snap) => {
        const messages = (snap.exists() && snap.data().messages) || [];
        setState({
          chatId,
          error: false,
          messages: messages.map((m) => ({ ...m, when: m.date?.toDate?.() ?? new Date() })),
        });
      },
      (err) => {
        console.error("Couldn't load messages:", err);
        setState({ chatId, messages: null, error: true });
      }
    );
  }, [chatId]);

  return state.chatId === chatId && chatId
    ? { messages: state.messages, error: state.error }
    : { messages: null, error: false };
};
