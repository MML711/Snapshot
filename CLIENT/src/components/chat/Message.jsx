import React from "react";
import { fullDate } from "../../utils/time";

// A run of messages from one person: theirs on the left with their picture
// beside the last one, yours on the right. Hovering a message shows when it
// was sent; a picture opens full size in a new tab.
const MessageGroup = ({ group, mine, person, onImageLoad }) => (
  <div className={`group ${mine ? "out" : "in"}`}>
    {!mine && <img className="avatar" src={person.picture} alt="" />}
    <div className="bubbles">
      <span className="who">{mine ? "You" : person.name}</span>
      {group.messages.map((m) => (
        <div className="message" key={m.id} title={fullDate(m.when)}>
          {m.text && <p className="bubble">{m.text}</p>}
          {m.img && (
            <a className="photo" href={m.img} target="_blank" rel="noopener noreferrer">
              <img src={m.img} alt={mine ? "A photo you sent" : `A photo from ${person.name}`} onLoad={onImageLoad} />
            </a>
          )}
        </div>
      ))}
    </div>
  </div>
);

export default MessageGroup;
