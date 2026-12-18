import moment from "moment";
import { db } from "../connect.js";
import { HttpError } from "../middleware/errors.js";
import { toId, toUrl } from "../validate.js";

// Your own stories and those of people you follow, newest first, each with
// its author's name, username and picture.
export const getStories = async (req, res) => {
  const [rows] = await db.query(
    `SELECT s.*, u.name, u.username, u.profilePic FROM stories AS s
      JOIN users AS u ON (u.id = s.userId)
      LEFT JOIN relationships AS r ON (r.followedUserId = s.userId AND r.followerUserId = ?)
      WHERE s.userId = ? OR r.id IS NOT NULL
      ORDER BY s.createdAt DESC, s.id DESC
      LIMIT 15`,
    [req.userId, req.userId]
  );
  return res.status(200).json(rows);
};

export const addStory = async (req, res) => {
  const img = toUrl(req.body.img, "Image", { httpsOnly: true });

  const [result] = await db.query(
    "INSERT INTO stories (`img`, `userId`, `createdAt`) VALUES (?)",
    [[img, req.userId, moment(Date.now()).format("YYYY-MM-DD HH:mm:ss")]]
  );
  return res.status(201).json({ id: result.insertId });
};

export const deleteStory = async (req, res) => {
  const storyId = toId(req.params.id, "Story id");

  const [rows] = await db.query("SELECT userId FROM stories WHERE id = ?", [
    storyId,
  ]);
  if (!rows.length) throw new HttpError(404, "Story not found");
  if (rows[0].userId !== req.userId) {
    throw new HttpError(403, "You can only delete your own stories");
  }

  await db.query("DELETE FROM stories WHERE id = ?", [storyId]);
  return res.status(200).json("Story has been deleted.");
};
