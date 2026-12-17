import jwt from "jsonwebtoken";
import { db } from "../connect.js";

// Every route except register and login goes through this. It checks the JWT
// the client sends in the accessToken header (added by the Axios interceptor)
// and puts the logged-in user's id on req.userId. Handlers take the user's id
// from here, never from the request body, so nobody can act as someone else.
export const requireAuth = async (req, res, next) => {
  const token = req.headers.accesstoken;
  if (!token) return res.status(401).json("Not logged in");

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET_KEY);
  } catch (err) {
    return res
      .status(401)
      .json(
        err instanceof jwt.TokenExpiredError
          ? "Your session has expired. Please log in again."
          : "Your session has ended. Please log in again."
      );
  }

  // The token is only as good as its account: once the account is gone
  // (for example, the demo data was reset), its tokens stop working at once
  // instead of when they expire.
  try {
    const [rows] = await db.query("SELECT id FROM users WHERE id = ?", [payload.id]);
    if (!rows.length) {
      return res.status(401).json("Your session has ended. Please log in again.");
    }
  } catch (err) {
    return next(err);
  }

  req.userId = payload.id;
  return next();
};
