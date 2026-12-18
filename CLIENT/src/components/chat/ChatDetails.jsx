import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import LinkRoundedIcon from "@mui/icons-material/LinkRounded";
import { websiteLink } from "../../utils/links";
import { fullDate } from "../../utils/time";

// Who the chat is with (their picture, name, city and website, and a link
// to their profile) and the photos sent in it, newest first. Beside the
// conversation on big screens; over it on smaller ones, where it has a close
// button, takes the focus when it opens, and closes with Escape.
const ChatDetails = ({ person, messages, onClose }) => {
  const { profile } = person;
  const website = profile?.website && websiteLink(profile.website);
  const photos = (messages || []).filter((m) => m.img).reverse();

  const closeButton = useRef();
  useEffect(() => {
    const button = closeButton.current;
    // The close button shows only where the panel covers the conversation.
    if (button && getComputedStyle(button).display !== "none") button.focus();
  }, []);

  return (
    <aside
      id="chatDetails"
      className="chatDetails"
      aria-label={`About ${person.name}`}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <button ref={closeButton} className="close" onClick={onClose} aria-label="Close" title="Close">
        <CloseRoundedIcon />
      </button>
      <img className="avatar" src={person.picture} alt="" />
      <h2 className="name">{person.name}</h2>
      <span className="username">@{person.username}</span>
      {(profile?.city || website) && (
        <div className="facts">
          {profile?.city && (
            <span>
              <PlaceOutlinedIcon aria-hidden="true" />
              {profile.city}
            </span>
          )}
          {website && (
            <a href={website.href} target="_blank" rel="noopener noreferrer">
              <LinkRoundedIcon aria-hidden="true" />
              {website.label}
            </a>
          )}
        </div>
      )}
      {profile && (
        <Link className="viewProfile" to={`/profile/${profile.id}`}>
          View profile
        </Link>
      )}
      <h3>Photos in this chat</h3>
      {photos.length === 0 ? (
        <p className="empty">No photos yet.</p>
      ) : (
        <div className="photos">
          {photos.map((m) => (
            <a key={m.id} href={m.img} target="_blank" rel="noopener noreferrer" title={fullDate(m.when)}>
              <img src={m.img} alt={`Sent ${fullDate(m.when)}`} />
            </a>
          ))}
        </div>
      )}
    </aside>
  );
};

export default ChatDetails;
