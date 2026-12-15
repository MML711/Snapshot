import express from "express";
import { asyncHandler } from "../middleware/errors.js";
import { getStories, addStory, deleteStory } from "../controllers/story.js";

const router = express.Router();

router.get("/", asyncHandler(getStories));
router.post("/", asyncHandler(addStory));
router.delete("/:id", asyncHandler(deleteStory));

export default router;
