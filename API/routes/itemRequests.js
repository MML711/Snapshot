import express from "express";
import { asyncHandler } from "../middleware/errors.js";
import { getPictures, getFriends, getSuggestions } from "../controllers/itemRequest.js";

const router = express.Router();

router.get("/pictures/:userId", asyncHandler(getPictures));
router.get("/friends/:userId", asyncHandler(getFriends));
router.get("/suggestions/:userId", asyncHandler(getSuggestions));

export default router;
