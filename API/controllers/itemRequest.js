import { db } from "../connect.js";
import { toId } from "../validate.js";

// Every image a user has posted, in posts or stories, newest first.
export const getPictures = async (req, res) => {
  const userId = toId(req.params.userId, "User id");

  const [rows] = await db.query(
    `SELECT p.img, p.createdAt FROM posts AS p WHERE p.userId = ? AND p.img IS NOT NULL AND p.img != ''
      UNION ALL
      SELECT s.img, s.createdAt FROM stories AS s WHERE s.userId = ?
      ORDER BY createdAt DESC`,
    [userId, userId]
  );
  return res.status(200).json(rows);
};

// Everyone the given user follows.
export const getFriends = async (req, res) => {
  const userId = toId(req.params.userId, "User id");

  const [rows] = await db.query(
    `SELECT u.id AS userId, u.name, u.username, u.profilePic FROM users AS u
      JOIN relationships AS r ON (u.id = r.followedUserId)
      WHERE r.followerUserId = ? ORDER BY u.id DESC`,
    [userId]
  );
  return res.status(200).json(rows);
};

// People the given user doesn't follow yet, newest accounts first.
export const getSuggestions = async (req, res) => {
  const userId = toId(req.params.userId, "User id");

  const [rows] = await db.query(
    `SELECT u.id AS userId, u.name, u.username, u.profilePic FROM users AS u
      LEFT JOIN relationships AS r ON (u.id = r.followedUserId AND r.followerUserId = ?)
      WHERE r.followedUserId IS NULL AND u.id != ? ORDER BY u.id DESC`,
    [userId, userId]
  );
  return res.status(200).json(rows);
};
