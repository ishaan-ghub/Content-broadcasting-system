import { sendResponse } from "../utils/utils.js";
import {
  getLiveContentByTeacherService,
  getMyUploadStatusService,
  uploadContentService,
} from "../services/teacher.service.js";

export const uploadContent = async (req, res) => {
  try {
    return await uploadContentService(res, req.body, req.file, req.user);
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};

export const getMyUploadStatus = async (req, res) => {
  try {
    return await getMyUploadStatusService(res, req.user);
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};

export const getLiveContentByTeacher = async (req, res) => {
  try {
    const { teacherRef } = req.params;
    const { subject } = req.query;
    return await getLiveContentByTeacherService(res, teacherRef, subject);
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};
