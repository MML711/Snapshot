import React, { useContext, useState } from "react";
import Img from "../../assets/Img/img.png";
import { FirebaseAuthContext } from "../../context/firebaseAuthContext";
import { ChatContext } from "../../context/chatContext";
import { db } from "../../firebase";
import { v4 as uuid } from "uuid";
import { Timestamp, arrayUnion, doc, serverTimestamp, writeBatch } from "firebase/firestore";
import { IMAGE_ACCEPT, checkImage, uploadImage, useObjectUrl } from "../../utils/images";
import { errorMessage } from "../../utils/errors";

// The Firestore rules refuse longer messages.
const MAX_LENGTH = 5000;

const Input = () => {
  const [text, setText] = useState("");
  const [img, setImg] = useState(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const preview = useObjectUrl(img);
  const { firebaseCurrentUser } = useContext(FirebaseAuthContext);
  const { data } = useContext(ChatContext);

  const handleFile = (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const problem = checkImage(file);
    setError(problem || "");
    setImg(problem ? null : file);
  };

  // Uploads the image (if any) and waits for its link, then saves the
  // message and both people's chat-list entries in one batch, so they're
  // saved together or not at all. The input is cleared only once it's saved.
  const handleSend = async () => {
    if (!data.chatId || sending) return;
    const message = text.trim();
    if (!message && !img) return;

    setSending(true);
    setError("");
    try {
      const imgUrl = img ? await uploadImage(img, "ChatImagePosts") : null;

      const batch = writeBatch(db);
      batch.update(doc(db, "chats", data.chatId), {
        messages: arrayUnion({
          id: uuid(),
          text: message,
          senderId: firebaseCurrentUser.uid,
          date: Timestamp.now(),
          ...(imgUrl && { img: imgUrl }),
        }),
      });

      const lastMessage = {
        [data.chatId + ".lastMessage"]: { text: message || "Photo" },
        [data.chatId + ".date"]: serverTimestamp(),
      };
      batch.update(doc(db, "userChats", firebaseCurrentUser.uid), lastMessage);
      batch.update(doc(db, "userChats", data.user.uid), lastMessage);

      await batch.commit();

      setText("");
      setImg(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSending(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div className="input">
      {error && (
        <span className="form-error" role="alert">
          {error}
        </span>
      )}
      <input
        type="text"
        placeholder={data.chatId ? "Type something..." : "Pick a chat first"}
        disabled={!data.chatId}
        maxLength={MAX_LENGTH}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKey}
        value={text}
      />
      <div className="send">
        {preview && (
          <img
            className="imgFile"
            src={preview}
            alt="Chosen file, click to remove"
            title="Click to remove"
            onClick={() => setImg(null)}
          />
        )}
        <input
          type="file"
          style={{ display: "none" }}
          id="file"
          accept={IMAGE_ACCEPT}
          disabled={!data.chatId}
          onChange={handleFile}
        />
        <label htmlFor="file">
          <img src={Img} alt="Attach a file" />
        </label>
        <button onClick={handleSend} disabled={!data.chatId || sending}>
          {sending ? "Sending..." : "Send"}
        </button>
      </div>
    </div>
  );
};

export default Input;
