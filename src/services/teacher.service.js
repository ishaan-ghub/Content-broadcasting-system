import {
  getActiveContentForTeacher,
  createContentWithSchedule,
  checkRotationOrderExists,
  getTeacherUploads,
} from "../models/content.model.js";
import { sendResponse } from "../utils/utils.js";

export const uploadContentService = async (
  res,
  {
    title,
    description,
    subject,
    start_time,
    end_time,
    rotation_order,
    duration,
  },
  file,
  user,
) => {
  if (!title || !subject) {
    return sendResponse(res, 400, "Title and subject required");
  }

  if (!file) {
    return sendResponse(res, 400, "File is required");
  }

  if (!rotation_order) {
    return sendResponse(res, 400, "rotation order required");
  }
  const order = Number(rotation_order);

  if (isNaN(order) || order <= 0 || !Number.isInteger(order)) {
    return sendResponse(res, 400, "Rotation order must be a positive integer");
  }

  let parsedDuration;
  if (duration !== undefined && duration !== null && duration !== "") {
    parsedDuration = Number(duration);

    if (isNaN(parsedDuration) || parsedDuration <= 0) {
      return sendResponse(res, 400, "Duration must be a positive number");
    }
  }
  const exists = await checkRotationOrderExists(subject, order);
  if (exists) {
    return sendResponse(
      res,
      400,
      "Rotation order already exists for this subject",
    );
  }

  const startTime = new Date(start_time);
  const endTime = new Date(end_time);
  const now = new Date();

  if (isNaN(startTime) || isNaN(endTime)) {
    return sendResponse(res, 400, "Invalid date format");
  }

  if (startTime >= endTime) {
    return sendResponse(res, 400, "Start must be before end");
  }

  if (startTime < now) {
    return sendResponse(res, 400, "Start time must be in future");
  }
  const formattedStart = startTime.toISOString().slice(0, 19).replace("T", " ");
  const formattedEnd = endTime.toISOString().slice(0, 19).replace("T", " ");


  const contentId = await createContentWithSchedule({
    title,
    description,
    subject,
    file_path: file.path,
    uploaded_by: user.id,
    start_time:formattedStart,
    end_time: formattedEnd,
    rotation_order: order,
    duration: parsedDuration ?? duration,
  });

  return sendResponse(res, 201, "Content uploaded successfully", { contentId });
};

export const getMyUploadStatusService = async (res, user) => {
  const uploads = await getTeacherUploads(user.id);
  return sendResponse(res, 200, "Upload status fetched successfully", {
    total: uploads.length,
    uploads,
  });
};

export const getLiveContentByTeacherService = async (res, teacherRef, subject) => {
  const teacherId = Number(String(teacherRef || "").trim());
  const normalizedSubject = String(subject || "").trim();

  if (!Number.isInteger(teacherId) || teacherId <= 0) {
    return sendResponse(res, 400, "Invalid teacher identifier");
  }

  if (!normalizedSubject) {
    return sendResponse(res, 400, "subject is required");
  }

  const activeContent = await getActiveContentForTeacher(teacherId, normalizedSubject);
  if (activeContent.length === 0) {
    return sendResponse(res, 200, "No content available");
  }

  const totalDuration = activeContent.reduce(
    (sum, content) => sum + Number(content.duration || 0),
    0,
  );

  if (totalDuration <= 0) {
    return sendResponse(res, 200, "No content available");
  }

  const startTime = new Date(activeContent[0].start_time);
  const now = new Date();
  const elapsedMinutes = (now - startTime) / (1000 * 60);
  const position = elapsedMinutes % totalDuration;

  let cumulative = 0;
  for (const content of activeContent) {
    cumulative += Number(content.duration);
    if (position < cumulative) {
      return sendResponse(res, 200, "Current broadcasting content", {
        teacher: teacherId,
        contentId: content.id,
        title: content.title,
        description: content.description,
        subject: normalizedSubject,
        file_path: content.file_path,
        remainingTime: cumulative - position,
      });
    }
  }

  return sendResponse(res, 200, "Current broadcasting content", {
    teacher: teacherId,
    contentId: activeContent[0].id,
    title: activeContent[0].title,
    description: activeContent[0].description,
    subject: normalizedSubject,
    file_path: activeContent[0].file_path,
    remainingTime: Number(activeContent[0].duration),
  });
};
