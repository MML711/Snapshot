import { useCallback, useContext, useEffect, useRef, useState } from "react";
import "./stories.scss";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import { AuthContext } from "../../context/authContext";
import { useQuery } from "@tanstack/react-query";
import { makeRequest } from "../../axios";
import Add from "./Add";
import Story from "./Story";
import { avatarOf } from "../../utils/images";
import { errorMessage } from "../../utils/errors";

// A row of story cards: "Create story" first, then your own stories, then
// those of people you follow, newest first. Arrows scroll it when it's
// wider than the feed.
const Stories = () => {
  const [openUpdate, setOpenUpdate] = useState(false);
  const [scroll, setScroll] = useState({ back: false, more: false });
  const row = useRef(null);

  const { currentUser } = useContext(AuthContext);

  const { isLoading, error, data } = useQuery(["stories"], () =>
    makeRequest.get("/stories").then((res) => {
      return res.data;
    })
  );

  // Your own first; otherwise as the API sends them (newest first).
  const stories = [...(data || [])].sort(
    (a, b) => (b.userId === currentUser.id) - (a.userId === currentUser.id)
  );

  const measure = useCallback(() => {
    const el = row.current;
    if (!el) return;
    setScroll({
      back: el.scrollLeft > 4,
      more: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, data]);

  const scrollBy = (direction) =>
    row.current?.scrollBy({ left: direction * 240, behavior: "smooth" });

  return (
    <div className="stories">
      <div className="row" ref={row} onScroll={measure}>
        <button className="story create" onClick={() => setOpenUpdate(true)}>
          <img className="pic" src={avatarOf(currentUser.profilePic)} alt="" />
          <span className="plus" aria-hidden="true">
            <AddRoundedIcon />
          </span>
          <span className="who">Create story</span>
        </button>
        {isLoading ? (
          <span className="status">Loading...</span>
        ) : error ? (
          <span className="status form-error" role="alert">
            Couldn't load stories. {errorMessage(error)}
          </span>
        ) : (
          stories.map((story) => <Story key={story.id} story={story} />)
        )}
      </div>
      {scroll.back && (
        <button className="arrow back" onClick={() => scrollBy(-1)} aria-label="Earlier stories">
          <ChevronLeftRoundedIcon />
        </button>
      )}
      {scroll.more && (
        <button className="arrow next" onClick={() => scrollBy(1)} aria-label="More stories">
          <ChevronRightRoundedIcon />
        </button>
      )}
      {openUpdate && (
        <Add setOpenUpdate={setOpenUpdate} pic={avatarOf(currentUser.profilePic)} />
      )}
    </div>
  );
};

export default Stories;
