import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../connect.js";
import { HttpError } from "../middleware/errors.js";
import {
  toEmail,
  toPassword,
  toText,
  toUrl,
  toUsername,
} from "../validate.js";
import { NAME_MAX } from "../rules.js";

// Compared against when no account has the email, so a login for an unknown
// email takes as long as a wrong password and the timing doesn't reveal which
// emails are registered.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

const WRONG_LOGIN = "Wrong email or password";

export const register = async (req, res) => {
  const username = toUsername(req.body.username);
  const email = toEmail(req.body.email);
  const password = toPassword(req.body.password);
  const name = toText(req.body.name, "Name", { max: NAME_MAX });
  const profilePic = toUrl(req.body.profilePic, "Profile picture", {
    optional: true,
    httpsOnly: true,
  });
  const coverPic = toUrl(req.body.coverPic, "Cover picture", {
    optional: true,
    httpsOnly: true,
  });

  const [taken] = await db.query(
    "SELECT username, email FROM users WHERE username = ? OR email = ?",
    [username, email]
  );
  if (taken.some((user) => user.username.toLowerCase() === username.toLowerCase())) {
    throw new HttpError(409, "That username is taken");
  }
  if (taken.length) {
    throw new HttpError(409, "That email is already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await db.query(
    "INSERT INTO users (`username`, `email`, `password`, `name`, `profilePic`, `coverPic`) VALUES (?, ?, ?, ?, ?, ?)",
    [username, email, hashedPassword, name, profilePic, coverPic]
  );

  return res.status(201).json("User has been created.");
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    throw new HttpError(400, "Email and password are required");
  }

  const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [
    email.trim(),
  ]);
  const user = rows[0];

  // Same message and similar timing whether the email or the password is wrong.
  const passwordMatches = await bcrypt.compare(
    password,
    user ? user.password : DUMMY_HASH
  );
  if (!user || !passwordMatches) throw new HttpError(401, WRONG_LOGIN);

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET_KEY, {
    expiresIn: "15h",
  });

  const { password: _hash, ...info } = user;
  return res.status(200).json({ accessToken: token, info });
};

// The token lives in the browser's localStorage, so logging out happens there.
// This endpoint stays so the client has one place to call.
export const logout = (req, res) => {
  res.status(200).json("User has been logged out");
};
