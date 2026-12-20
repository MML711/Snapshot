import express from "express";
import { asyncHandler } from "../middleware/errors.js";
import { getUser, updateUser } from "../controllers/user.js";

const router = express.Router();

router.get("/find/:userId", asyncHandler(getUser));
router.put("/", asyncHandler(updateUser));

export default router;
