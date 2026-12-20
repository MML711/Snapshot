import { db } from "../connect.js";
import { HttpError } from "../middleware/errors.js";
import { toId } from "../validate.js";

// The ids of everyone who follows the given user.
export const getRelationships = async (req, res) => {
  const followedUserId = toId(req.query.followedUserId, "User id");

  const [rows] = await db.query(
    "SELECT followerUserId FROM relationships WHERE followedUserId = ?",
    [followedUserId]
  );
  return res.status(200).json(rows.map((row) => row.followerUserId));
};

// Following someone twice hits the unique key: 409 from the error handler.
// Following a user who doesn't exist fails the foreign key: 404.
export const addRelationship = async (req, res) => {
  const userId = toId(req.body.userId, "User id");
  if (userId === req.userId) throw new HttpError(400, "You can't follow yourself");

  await db.query(
    "INSERT INTO relationships (`followerUserId`, `followedUserId`) VALUES (?, ?)",
    [req.userId, userId]
  );
  return res.status(201).json("Following");
};

export const deleteRelationship = async (req, res) => {
  const userId = toId(req.query.userId, "User id");

  await db.query(
    "DELETE FROM relationships WHERE `followerUserId` = ? AND `followedUserId` = ?",
    [req.userId, userId]
  );
  return res.status(200).json("Unfollowed");
};
