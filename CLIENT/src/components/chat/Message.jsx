import React, { useContext, useEffect, useRef } from "react";
import { FirebaseAuthContext } from "../../context/firebaseAuthContext";
import { ChatContext } from "../../context/chatContext";
import moment from "moment";
import { avatarOf } from "../../utils/images";

const Message = ({ message }) => {
  const { firebaseCurrentUser } = useContext(FirebaseAuthContext);
  const { data } = useContext(ChatContext);

  const ref = useRef();

  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth" });
  }, [message]);

  return (
    <div
      ref={ref}
      className={`message ${
        message.senderId === firebaseCurrentUser?.uid && "owner"
      }`}
    >
      <div className="messageInfo">
        <img
          src={avatarOf(
            message.senderId === firebaseCurrentUser?.uid
              ? firebaseCurrentUser?.photoURL
              : data.user.photoURL
          )}
          alt=""
        />
        <span>{message.date ? moment(message.date.toDate()).fromNow() : ""}</span>
      </div>
      <div className="messageContent">
        {message.text && <p>{message.text}</p>}
        {message.img && <img src={message.img} alt="" />}
      </div>
    </div>
  );
};

export default Message;
