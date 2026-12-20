// First, so .env is loaded before any other module reads process.env.
import "dotenv/config";
import express from "express";
const app = express();
import { requireAuth } from "./middleware/auth.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import authRoutes from "./routes/auth.js";
import commentRoutes from "./routes/comments.js";
import likeRoutes from "./routes/likes.js";
import postRoutes from "./routes/posts.js";
import userRoutes from "./routes/users.js";
import relationshipRoutes from "./routes/relationships.js";
import storyRoutes from "./routes/stories.js";
import itemRequestRoutes from "./routes/itemRequests.js";
import cors from "cors";
import cookieParser from "cookie-parser";

const PORT = process.env.PORT || 7000;

// Behind a hosting provider's proxy, set TRUST_PROXY to the number of
// proxies (usually 1) so Express reads each visitor's address from the
// X-Forwarded-For header; the login limits count failures per address.
// Unset, Express trusts no proxy, so a visitor can't fake that header.
if (process.env.TRUST_PROXY) {
  app.set("trust proxy", Number(process.env.TRUST_PROXY));
}

const CLIENT_URL = process.env.CLIENT_URL;
if (!CLIENT_URL) {
  console.warn("CLIENT_URL isn't set, so browsers can't call the API. See .env.example.");
}

// Lets the React app, and only the React app, call the API from the
// browser. Without CLIENT_URL no site may: an undefined origin would make
// the cors package allow every site. The token travels in a header, not a
// cookie, so no credentials are needed.
app.use(
  cors({
    origin: CLIENT_URL || false,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "accessToken"],
  })
);

// Parses JSON bodies into req.body.
app.use(express.json());

app.use(cookieParser());

app.use("/api/auth", authRoutes);

// Every other route needs a logged-in user.
app.use("/api/comments", requireAuth, commentRoutes);
app.use("/api/likes", requireAuth, likeRoutes);
app.use("/api/posts", requireAuth, postRoutes);
app.use("/api/users", requireAuth, userRoutes);
app.use("/api/stories", requireAuth, storyRoutes);
app.use("/api/relationships", requireAuth, relationshipRoutes);
app.use("/api/items", requireAuth, itemRequestRoutes);

app.use("/api", notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`API Server now listening on port ${PORT}`);
});
