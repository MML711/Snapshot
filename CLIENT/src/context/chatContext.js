import { createContext, useContext, useEffect, useReducer } from "react";
import { FirebaseAuthContext } from "./firebaseAuthContext";

export const ChatContext = createContext();

// No chat is open until the user picks one.
const INITIAL_STATE = {
  chatId: null,
  user: {},
};

// A chat's id is the two Firebase uids joined, the larger one first. The
// Firestore rules build it the same way to check who may read a chat.
export const chatIdOf = (uidA, uidB) =>
  uidA > uidB ? uidA + uidB : uidB + uidA;

export const ChatContextProvider = ({ children }) => {
  const { firebaseCurrentUser } = useContext(FirebaseAuthContext);

  const chatReducer = (state, action) => {
    switch (action.type) {
      case "CHANGE_USER":
        return {
          user: action.payload,
          chatId: chatIdOf(firebaseCurrentUser.uid, action.payload.uid),
        };
      case "RESET":
        return INITIAL_STATE;
      default:
        return state;
    }
  };

  const [state, dispatch] = useReducer(chatReducer, INITIAL_STATE);

  // Close the open chat when someone else logs in on this browser.
  const uid = firebaseCurrentUser?.uid;
  useEffect(() => {
    dispatch({ type: "RESET" });
  }, [uid]);

  return (
    <ChatContext.Provider value={{ data: state, dispatch }}>
      {children}
    </ChatContext.Provider>
  );
};
