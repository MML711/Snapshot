import moment from "moment";
import { db } from "../connect.js";
import { HttpError } from "../middleware/errors.js";
import { toId, toText, toUrl } from "../validate.js";
import { POST_MAX } from "../rules.js";

// Each post with its author's name, username and picture, and how many
// comments it has.
const POSTS_WITH_AUTHOR = `SELECT p.*, u.id AS userId, u.name, u.username, u.profilePic,
    (SELECT COUNT(*) FROM comments AS c WHERE c.postId = p.id) AS commentCount
  FROM posts AS p JOIN users AS u ON (u.id = p.userId)`;

// With ?userId=, that user's posts (their profile page). Without it, the
// home feed.
export const getPosts = async (req, res) => {
  const { userId } = req.query;

  const [rows] =
    userId === undefined
      ? await db.query(
          `${POSTS_WITH_AUTHOR} ORDER BY p.createdAt DESC, p.id DESC`
        )
      : await db.query(
          `${POSTS_WITH_AUTHOR} WHERE p.userId = ? ORDER BY p.createdAt DESC, p.id DESC`,
          [toId(userId, "User id")]
        );

  return res.status(200).json(rows);
};

export const addPost = async (req, res) => {
  const desc = toText(req.body.desc, "Post text", { max: POST_MAX, optional: true });
  const img = toUrl(req.body.img, "Image", { optional: true, httpsOnly: true });
  if (!desc && !img) throw new HttpError(400, "Write something or add an image");

  const [result] = await db.query(
    "INSERT INTO posts (`desc`, `img`, `createdAt`, `userId`) VALUES (?)",
    [[desc, img, moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"), req.userId]]
  );

  return res.status(201).json({ id: result.insertId });
};

export const deletePost = async (req, res) => {
  const postId = toId(req.params.id, "Post id");

  const [rows] = await db.query("SELECT userId FROM posts WHERE id = ?", [postId]);
  if (!rows.length) throw new HttpError(404, "Post not found");
  if (rows[0].userId !== req.userId) {
    throw new HttpError(403, "You can only delete your own posts");
  }

  // Its comments and likes go with it (ON DELETE CASCADE).
  await db.query("DELETE FROM posts WHERE id = ?", [postId]);
  return res.status(200).json("Post has been deleted");
};
