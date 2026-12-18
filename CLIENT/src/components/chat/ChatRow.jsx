import { useChatPerson } from "../../utils/profiles";
import { fullDate, shortAgo } from "../../utils/time";

// One person in the chat list or the search result: their picture and name,
// a line under it, and when the chat last changed.
const ChatRow = ({ userInfo, line, date, current, onClick }) => {
  const person = useChatPerson(userInfo);

  return (
    <button
      type="button"
      className={`chatRow${current ? " on" : ""}`}
      aria-current={current ? "true" : undefined}
      onClick={onClick}
    >
      <img className="avatar" src={person.picture} alt="" />
      <span className="names">
        <span className="top">
          <span className="name">{person.name}</span>
          {date && (
            <time className="time" dateTime={date.toISOString()} title={fullDate(date)}>
              {shortAgo(date)}
            </time>
          )}
        </span>
        <span className="line">{line}</span>
      </span>
    </button>
  );
};

export default ChatRow;
