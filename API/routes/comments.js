import express from "express";
import { asyncHandler } from "../middleware/errors.js";
import { getComments, addComment, deleteComment } from "../controllers/comment.js";

const router = express.Router();

router.get("/", asyncHandler(getComments));
router.post("/", asyncHandler(addComment));
router.delete("/:id", asyncHandler(deleteComment));

export default router;
