import moment from "moment";
import { db } from "../connect.js";
import { HttpError } from "../middleware/errors.js";
import { toId, toText } from "../validate.js";
import { COMMENT_MAX } from "../rules.js";

export const getComments = async (req, res) => {
  const postId = toId(req.query.postId, "Post id");

  const [rows] = await db.query(
    `SELECT c.*, u.id AS userId, u.name, u.profilePic FROM comments AS c JOIN users AS u ON (u.id = c.userId)
      WHERE c.postId = ? ORDER BY c.createdAt DESC, c.id DESC`,
    [postId]
  );
  return res.status(200).json(rows);
};

export const addComment = async (req, res) => {
  const desc = toText(req.body.desc, "Comment", { max: COMMENT_MAX });
  const postId = toId(req.body.postId, "Post id");

  // A postId that doesn't exist fails the foreign key: 404 from the error handler.
  const [result] = await db.query(
    "INSERT INTO comments (`desc`, `userId`, `postId`, `createdAt`) VALUES (?)",
    [[desc, req.userId, postId, moment(Date.now()).format("YYYY-MM-DD HH:mm:ss")]]
  );
  return res.status(201).json({ id: result.insertId });
};

export const deleteComment = async (req, res) => {
  const commentId = toId(req.params.id, "Comment id");

  const [rows] = await db.query("SELECT userId FROM comments WHERE id = ?", [
    commentId,
  ]);
  if (!rows.length) throw new HttpError(404, "Comment not found");
  if (rows[0].userId !== req.userId) {
    throw new HttpError(403, "You can only delete your own comments");
  }

  await db.query("DELETE FROM comments WHERE id = ?", [commentId]);
  return res.json("Comment has been deleted");
};
