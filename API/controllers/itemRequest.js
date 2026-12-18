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

// The people the given user follows (f) who follow the suggested person (u):
// "mine" is the given user following f, "theirs" is f following u.
const FOLLOWED_BY = `relationships AS mine
  JOIN relationships AS theirs ON (theirs.followerUserId = mine.followedUserId)
  JOIN users AS f ON (f.id = mine.followedUserId)
  WHERE mine.followerUserId = ? AND theirs.followedUserId = u.id`;

// People the given user doesn't follow yet. Each comes with how many of the
// people they follow follow that person, and the first of those names (for
// "Followed by Jonah Kim and 2 more"). The most followed that way come
// first, then the newest accounts.
export const getSuggestions = async (req, res) => {
  const userId = toId(req.params.userId, "User id");

  const [rows] = await db.query(
    `SELECT u.id AS userId, u.name, u.username, u.profilePic,
        (SELECT COUNT(*) FROM ${FOLLOWED_BY}) AS mutualCount,
        (SELECT f.name FROM ${FOLLOWED_BY} ORDER BY f.name LIMIT 1) AS followedBy
      FROM users AS u
      LEFT JOIN relationships AS r ON (u.id = r.followedUserId AND r.followerUserId = ?)
      WHERE r.followedUserId IS NULL AND u.id != ?
      ORDER BY mutualCount DESC, u.id DESC`,
    [userId, userId, userId, userId]
  );
  return res.status(200).json(rows);
};
