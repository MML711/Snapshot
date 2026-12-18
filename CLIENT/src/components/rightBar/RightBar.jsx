import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./rightBar.scss";
import { useQuery } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import { AuthContext } from "../../context/authContext";
import { ChatContext } from "../../context/chatContext";
import { FirebaseAuthContext } from "../../context/firebaseAuthContext";
import Friend from "../friend/Friend";
import { lastMessageText, useChatList } from "../../utils/chatList";
import { useChatPerson } from "../../utils/profiles";
import { fullDate, shortAgo } from "../../utils/time";

const REPO = "https://github.com/MML711/Snapshot";

// "Followed by Jonah Kim and 2 more": people you follow who follow them.
const followedBy = ({ followedBy: name, mutualCount }) =>
  name && `Followed by ${name}${mutualCount > 1 ? ` and ${mutualCount - 1} more` : ""}`;

const Suggestions = () => {
  const { currentUser } = useContext(AuthContext);

  const { isLoading, error, data } = useQuery(
    ["suggestion", currentUser.id],
    () =>
      makeRequest.get("/items/suggestions/" + currentUser.id).then((res) => {
        return res.data;
      })
  );

  return (
    <section className="panel suggestion">
      <h2 className="title">Suggestions for you</h2>
      <div className="wrapper">
        {isLoading ? (
          <p className="empty">Loading...</p>
        ) : error ? (
          <p className="empty">Couldn't load suggestions</p>
        ) : data.length === 0 ? (
          <p className="empty">You already follow everyone.</p>
        ) : (
          data.slice(0, 5).map((s) => (
            <div className="user" key={s.userId}>
              <Friend user={s} suggestion subtitle={followedBy(s)} />
            </div>
          ))
        )}
      </div>
    </section>
  );
};

// One chat: the other person, the last message and when. Opens it in
// Messages.
const RecentChat = ({ chat }) => {
  const { dispatch } = useContext(ChatContext);
  const { firebaseCurrentUser } = useContext(FirebaseAuthContext);
  const navigate = useNavigate();
  const person = useChatPerson(chat.userInfo);
  const date = chat.date?.toDate?.();

  const open = () => {
    dispatch({ type: "CHANGE_USER", payload: chat.userInfo });
    navigate("/chat");
  };

  return (
    <button className="chatRow" onClick={open}>
      <img src={person.picture} alt="" />
      <span className="names">
        <span className="name">{person.name}</span>
        <span className="sub">{lastMessageText(chat.lastMessage, firebaseCurrentUser?.uid)}</span>
      </span>
      {date && (
        <time className="time" dateTime={date.toISOString()} title={fullDate(date)}>
          {shortAgo(date)}
        </time>
      )}
    </button>
  );
};

const RecentChats = () => {
  const { chats, error } = useChatList();

  return (
    <section className="panel recentChats">
      <h2 className="title">
        Recent chats
        <Link to="/chat">See all</Link>
      </h2>
      {error ? (
        <p className="empty">Couldn't load your chats</p>
      ) : !chats ? (
        <p className="empty">Loading...</p>
      ) : chats.length === 0 ? (
        <p className="empty">No chats yet. Find someone in Messages.</p>
      ) : (
        chats.slice(0, 4).map((chat) => <RecentChat chat={chat} key={chat.chatId} />)
      )}
    </section>
  );
};

// Beside the feed and profiles on computers: people to follow, your latest
// chats, and a link to the code.
const RightBar = () => (
  <aside className="rightBar">
    <Suggestions />
    <RecentChats />
    <p className="footer">
      Snapshot ·{" "}
      <a href={REPO} target="_blank" rel="noopener noreferrer">
        Source on GitHub
      </a>
    </p>
  </aside>
);

export default RightBar;
