import express from "express";
import { asyncHandler } from "../middleware/errors.js";
import { getRelationships, addRelationship, deleteRelationship } from "../controllers/relationship.js";

const router = express.Router();

router.get("/", asyncHandler(getRelationships));
router.post("/", asyncHandler(addRelationship));
router.delete("/", asyncHandler(deleteRelationship));

export default router;
