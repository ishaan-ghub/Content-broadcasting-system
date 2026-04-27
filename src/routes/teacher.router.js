import express from "express";
import {
  getLiveContentByTeacher,
  getMyUploadStatus,
  uploadContent,
} from "../controllers/teacher.controller.js";
import { verifyRole } from "../middlewares/auth.middleware.js";
import upload from "../utils/upload.js";

const router = express.Router();

router.get("/content/live/:teacherRef", getLiveContentByTeacher);

router.post(
  "/content/upload",
  verifyRole("teacher"),
  upload.single("file"),
  uploadContent,
);
router.get("/content/my-uploads", verifyRole("teacher"), getMyUploadStatus);

export default router;
