import { db } from "../connect.js";
import { HttpError } from "../middleware/errors.js";
import { toId, toText, toUrl } from "../validate.js";
import { CITY_MAX, NAME_MAX, WEBSITE_MAX } from "../rules.js";

// Public profile fields. The email is added only for the profile's owner.
const PROFILE_COLUMNS =
  "id, username, email, name, profilePic, coverPic, city, website";

export const getUser = async (req, res) => {
  const userId = toId(req.params.userId, "User id");

  const [rows] = await db.query(
    `SELECT ${PROFILE_COLUMNS} FROM users WHERE id = ?`,
    [userId]
  );
  if (!rows.length) throw new HttpError(404, "User not found");

  const { email, ...profile } = rows[0];
  return res.json(userId === req.userId ? { ...profile, email } : profile);
};

// Fields a user may change, and how each is checked. Only the fields sent are
// updated, so a missing field never wipes what's saved.
const EDITABLE = {
  name: (value) => toText(value, "Name", { max: NAME_MAX }),
  city: (value) => toText(value, "City", { max: CITY_MAX, optional: true }),
  website: (value) => {
    const url = toUrl(value, "Website", { optional: true });
    if (url && url.length > WEBSITE_MAX) throw new HttpError(400, "Website is too long");
    return url;
  },
  profilePic: (value) =>
    toUrl(value, "Profile picture", { optional: true, httpsOnly: true }),
  coverPic: (value) =>
    toUrl(value, "Cover picture", { optional: true, httpsOnly: true }),
};

export const updateUser = async (req, res) => {
  const changes = {};
  for (const [field, check] of Object.entries(EDITABLE)) {
    if (field in req.body) changes[field] = check(req.body[field]);
  }
  if (!Object.keys(changes).length) {
    throw new HttpError(400, "Nothing to update");
  }

  const [result] = await db.query("UPDATE users SET ? WHERE id = ?", [
    changes,
    req.userId,
  ]);
  if (result.affectedRows === 0) throw new HttpError(404, "User not found");

  return res.json("Profile updated");
};
