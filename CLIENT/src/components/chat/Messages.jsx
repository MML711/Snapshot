import React, { useContext, useLayoutEffect, useRef } from "react";
import MessageGroup from "./Message";
import { FirebaseAuthContext } from "../../context/firebaseAuthContext";
import { clockTime, dayLabel } from "../../utils/time";

const NEW_GROUP_AFTER = 15 * 60 * 1000;
const NEW_SITTING_AFTER = 60 * 60 * 1000;

const sameDay = (a, b) => a.toDateString() === b.toDateString();

// The conversation as it's shown: a divider with the day and time at the
// start of each sitting (a new day, or after an hour's quiet), then runs of
// messages from the same person, with a new run after 15 minutes.
const layOut = (messages) => {
  const items = [];
  let group = null;
  let prev = null;
  for (const m of messages) {
    if (!prev || !sameDay(prev.when, m.when) || m.when - prev.when > NEW_SITTING_AFTER) {
      items.push({ divider: true, key: "at-" + m.id, when: m.when });
      group = null;
    }
    if (!group || group.senderId !== m.senderId || m.when - prev.when > NEW_GROUP_AFTER) {
      group = { key: m.id, senderId: m.senderId, messages: [] };
      items.push(group);
    }
    group.messages.push(m);
    prev = m;
  }
  return items;
};

const Messages = ({ person, messages, error }) => {
  const { firebaseCurrentUser } = useContext(FirebaseAuthContext);
  const uid = firebaseCurrentUser?.uid;

  // Keeps to the newest message while you're reading at the bottom, also
  // when a picture finishes loading and pushes it up. Scrolled up to read
  // something older, you stay there, unless you send something yourself.
  const box = useRef();
  const atBottom = useRef(true);
  const scrollDown = (always) => {
    const el = box.current;
    if (el && (always || atBottom.current)) el.scrollTop = el.scrollHeight;
  };
  const onScroll = () => {
    const el = box.current;
    atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };
  const last = messages?.[messages.length - 1];
  useLayoutEffect(() => {
    scrollDown(last?.senderId === uid);
  }, [last, uid]);

  return (
    <div
      className="messages"
      ref={box}
      onScroll={onScroll}
      role="log"
      aria-label={`Messages with ${person.name}`}
    >
      {error ? (
        <p className="note form-error">Couldn't load these messages.</p>
      ) : !messages ? (
        <p className="note">Loading...</p>
      ) : messages.length === 0 ? (
        <div className="note start">
          <img className="avatar" src={person.picture} alt="" />
          <p>No messages yet. Say hello to {person.name}!</p>
        </div>
      ) : (
        layOut(messages).map((item) =>
          item.divider ? (
            <p className="day" key={item.key}>
              <time dateTime={item.when.toISOString()}>
                {dayLabel(item.when)} · {clockTime(item.when)}
              </time>
            </p>
          ) : (
            <MessageGroup
              key={item.key}
              group={item}
              mine={item.senderId === uid}
              person={person}
              onImageLoad={() => scrollDown(false)}
            />
          )
        )
      )}
    </div>
  );
};

export default Messages;
