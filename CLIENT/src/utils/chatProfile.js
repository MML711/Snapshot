import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase";

// The chat needs two Firestore documents per account: users/{uid}, so other
// people can find it in the chat search, and userChats/{uid}, its chat list.
// Registration creates them. Login calls this again and creates any that are
// missing, so a registration that stopped halfway fixes itself.
export const ensureChatProfile = async (firebaseUser, username, photoURL) => {
  const userRef = doc(db, "users", firebaseUser.uid);
  const chatsRef = doc(db, "userChats", firebaseUser.uid);

  const [userSnap, chatsSnap] = await Promise.all([
    getDoc(userRef),
    getDoc(chatsRef),
  ]);

  if (!userSnap.exists()) {
    await setDoc(userRef, {
      uid: firebaseUser.uid,
      displayName: username,
      photoURL: photoURL || null,
    });
  }
  if (!chatsSnap.exists()) {
    await setDoc(chatsRef, {});
  }
};
