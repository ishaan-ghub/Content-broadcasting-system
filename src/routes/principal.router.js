import express from "express";
import {
  getContentList,
  reviewContent,
} from "../controllers/principal.controller.js";
import { verifyRole } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/content", verifyRole("principal"), getContentList);
router.patch("/content/review/:contentId", verifyRole("principal"), reviewContent);

export default router;
