import express from "express";
import { asyncHandler } from "../middleware/errors.js";
import { getPosts, addPost, deletePost } from "../controllers/post.js";

const router = express.Router();

router.get("/", asyncHandler(getPosts));
router.post("/", asyncHandler(addPost));
router.delete("/:id", asyncHandler(deletePost));

export default router;
