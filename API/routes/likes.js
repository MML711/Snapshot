import express from "express";
import { asyncHandler } from "../middleware/errors.js";
import { getLikes, addLike, deleteLike } from "../controllers/like.js";

const router = express.Router();

router.get("/", asyncHandler(getLikes));
router.post("/", asyncHandler(addLike));
router.delete("/", asyncHandler(deleteLike));

export default router;
