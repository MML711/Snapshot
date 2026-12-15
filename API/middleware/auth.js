import jwt from "jsonwebtoken";

// Every route except register and login goes through this. It checks the JWT
// the client sends in the accessToken header (added by the Axios interceptor)
// and puts the logged-in user's id on req.userId. Handlers take the user's id
// from here, never from the request body, so nobody can act as someone else.
export const requireAuth = (req, res, next) => {
  const token = req.headers.accesstoken;
  if (!token) return res.status(401).json("Not logged in");

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET_KEY);
    req.userId = payload.id;
    return next();
  } catch {
    return res
      .status(401)
      .json("Your session has expired. Please log in again.");
  }
};
