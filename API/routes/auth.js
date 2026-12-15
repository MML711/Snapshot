import express from "express";
import { asyncHandler } from "../middleware/errors.js";
import { register, login, logout } from "../controllers/auth.js";

const router = express.Router();

router.post("/register", asyncHandler(register));
router.post("/login", asyncHandler(login));
router.post("/logout", asyncHandler(logout));

export default router;
