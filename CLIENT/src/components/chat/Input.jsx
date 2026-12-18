import React, { useContext, useRef, useState } from "react";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { FirebaseAuthContext } from "../../context/firebaseAuthContext";
import { ChatContext } from "../../context/chatContext";
import { db } from "../../firebase";
import { v4 as uuid } from "uuid";
import { Timestamp, arrayUnion, doc, serverTimestamp, writeBatch } from "firebase/firestore";
import { IMAGE_ACCEPT, checkImage, uploadImage, useObjectUrl } from "../../utils/images";
import { errorMessage } from "../../utils/errors";
import { CHAT_MESSAGE_MAX } from "../../utils/rules";

// The box under the conversation: a message, a picture, or both.
const Input = ({ person }) => {
  const [text, setText] = useState("");
  const [img, setImg] = useState(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const picker = useRef();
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
  // saved together or not at all. The chat lists keep who sent the last
  // message, so yours shows as "You: ...".
  //
  // The box is emptied straight away, so the next message can be typed
  // while this one is on its way; if sending fails, the text and picture
  // come back. (Emptying it only after saving wiped whatever was typed in
  // the meantime.)
  const handleSend = async () => {
    if (!data.chatId || sending) return;
    const message = text.trim();
    const file = img;
    if (!message && !file) return;

    setSending(true);
    setError("");
    setText("");
    setImg(null);
    try {
      const imgUrl = file ? await uploadImage(file, "ChatImagePosts") : null;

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
        [data.chatId + ".lastMessage"]: {
          text: message || "Photo",
          senderId: firebaseCurrentUser.uid,
        },
        [data.chatId + ".date"]: serverTimestamp(),
      };
      batch.update(doc(db, "userChats", firebaseCurrentUser.uid), lastMessage);
      batch.update(doc(db, "userChats", data.user.uid), lastMessage);

      await batch.commit();
    } catch (err) {
      setError(errorMessage(err));
      // Put back what wasn't sent, unless something new was typed or chosen.
      setText((current) => current || message);
      setImg((current) => current || file);
    } finally {
      setSending(false);
    }
  };

  const firstName = (person.name || "").split(" ")[0];

  return (
    <form
      className="compose"
      onSubmit={(e) => {
        e.preventDefault();
        handleSend();
      }}
    >
      {error && (
        <span className="form-error" role="alert">
          {error}
        </span>
      )}
      {preview && (
        <div className="preview">
          <img src={preview} alt="Preview" />
          <button type="button" className="remove" onClick={() => setImg(null)} aria-label="Remove the picture" title="Remove">
            <CloseRoundedIcon />
          </button>
        </div>
      )}
      <div className="row">
        <div className="field">
          <input
            type="text"
            placeholder={`Message ${firstName}...`}
            aria-label="Message"
            maxLength={CHAT_MESSAGE_MAX}
            onChange={(e) => setText(e.target.value)}
            value={text}
          />
          <input type="file" hidden ref={picker} accept={IMAGE_ACCEPT} onChange={handleFile} />
          <button
            type="button"
            className="addImage"
            onClick={() => picker.current.click()}
            aria-label="Add a picture"
            title="Add a picture"
          >
            <ImageOutlinedIcon />
          </button>
        </div>
        <button
          type="submit"
          className="send"
          disabled={sending || (!text.trim() && !img)}
          aria-label={sending ? "Sending..." : "Send"}
          title="Send"
        >
          <SendRoundedIcon />
        </button>
      </div>
    </form>
  );
};

export default Input;
