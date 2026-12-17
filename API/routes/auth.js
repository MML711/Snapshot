import express from "express";
import { asyncHandler } from "../middleware/errors.js";
import { loginLimits } from "../middleware/rateLimits.js";
import { register, login, logout } from "../controllers/auth.js";

const router = express.Router();

router.post("/register", asyncHandler(register));
router.post("/login", loginLimits, asyncHandler(login));
router.post("/logout", asyncHandler(logout));

export default router;
