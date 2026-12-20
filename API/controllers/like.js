import { db } from "../connect.js";
import { toId } from "../validate.js";

export const getLikes = async (req, res) => {
  const postId = toId(req.query.postId, "Post id");

  const [rows] = await db.query("SELECT userId FROM likes WHERE postId = ?", [
    postId,
  ]);
  return res.status(200).json(rows.map((like) => like.userId));
};

// A second like of the same post hits the unique key: 409 from the error
// handler. A post that doesn't exist fails the foreign key: 404.
export const addLike = async (req, res) => {
  const postId = toId(req.body.postId, "Post id");

  await db.query("INSERT INTO likes (`userId`, `postId`) VALUES (?, ?)", [
    req.userId,
    postId,
  ]);
  return res.status(201).json("Post has been liked");
};

export const deleteLike = async (req, res) => {
  const postId = toId(req.query.postId, "Post id");

  await db.query("DELETE FROM likes WHERE `userId` = ? AND `postId` = ?", [
    req.userId,
    postId,
  ]);
  return res.status(200).json("Post has been unliked");
};
