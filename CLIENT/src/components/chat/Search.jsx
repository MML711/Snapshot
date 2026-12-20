import React, { useContext, useState } from "react";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  serverTimestamp,
  getDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "../../firebase";
import { FirebaseAuthContext } from "../../context/firebaseAuthContext";
import { ChatContext, chatIdOf } from "../../context/chatContext";
import { avatarOf } from "../../utils/images";
import { errorMessage } from "../../utils/errors";

const Search = () => {
  const [username, setUsername] = useState("");
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  const { firebaseCurrentUser } = useContext(FirebaseAuthContext);
  const { dispatch } = useContext(ChatContext);

  // Finds a user by their exact username.
  const handleSearch = async () => {
    const name = username.trim();
    setUser(null);
    setError("");
    if (!name) return;

    try {
      const q = query(collection(db, "users"), where("displayName", "==", name));
      const found = (await getDocs(q)).docs
        .map((d) => d.data())
        .find((u) => u.uid !== firebaseCurrentUser.uid);
      if (found) setUser(found);
      else setError("User not found");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleKey = (e) => {
    e.code === "Enter" && handleSearch();
  };

  // Opens the chat with this user, creating it first if it doesn't exist:
  // the chat document and an entry in each person's chat list, saved in one
  // batch so they're created together or not at all.
  const handleSelect = async () => {
    const combinedId = chatIdOf(firebaseCurrentUser.uid, user.uid);

    try {
      const res = await getDoc(doc(db, "chats", combinedId));

      if (!res.exists()) {
        const batch = writeBatch(db);
        batch.set(doc(db, "chats", combinedId), { messages: [] });

        batch.update(doc(db, "userChats", firebaseCurrentUser.uid), {
          [combinedId + ".userInfo"]: {
            uid: user.uid,
            displayName: user.displayName,
            photoURL: user.photoURL || null,
          },
          [combinedId + ".date"]: serverTimestamp(),
          [combinedId + ".lastMessage"]: {
            text: "",
          },
        });

        batch.update(doc(db, "userChats", user.uid), {
          [combinedId + ".userInfo"]: {
            uid: firebaseCurrentUser.uid,
            displayName: firebaseCurrentUser.displayName,
            photoURL: firebaseCurrentUser.photoURL || null,
          },
          [combinedId + ".date"]: serverTimestamp(),
          [combinedId + ".lastMessage"]: {
            text: "",
          },
        });

        await batch.commit();
      }

      dispatch({ type: "CHANGE_USER", payload: user });
      setUser(null);
      setUsername("");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="search">
      <div className="searchForm">
        <input
          type="text"
          placeholder="Find a user by username"
          onKeyDown={handleKey}
          onChange={(e) => setUsername(e.target.value)}
          value={username}
        />
      </div>
      {error && <span className="form-error">{error}</span>}
      {user && (
        <div className="userChat" onClick={handleSelect}>
          <img src={avatarOf(user.photoURL)} alt="" />
          <div className="userChatInfo">
            <span>{user.displayName}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Search;
