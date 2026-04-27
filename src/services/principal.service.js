import { getContentForPrincipal, reviewContent } from "../models/content.model.js";
import { sendResponse } from "../utils/utils.js";

export const reviewContentService = async (
  res,
  contentId,
  { status, reason },
  principal,
) => {
  const parsedContentId = Number(contentId);
  if (!Number.isInteger(parsedContentId) || parsedContentId <= 0) {
    return sendResponse(res, 400, "Invalid content id");
  }

  const normalizedStatus = String(status || "").trim().toLowerCase();
  if (!["approved", "rejected"].includes(normalizedStatus)) {
    return sendResponse(res, 400, "status must be approved or rejected");
  }

  const normalizedReason = reason ? String(reason).trim() : null;
  if (normalizedStatus === "rejected" && !normalizedReason) {
    return sendResponse(res, 400, "reason is required when status is rejected");
  }

  const affectedRows = await reviewContent(
    parsedContentId,
    normalizedStatus,
    normalizedStatus === "rejected" ? normalizedReason : null,
    principal.id,
  );

  if (!affectedRows) {
    return sendResponse(
      res,
      404,
      "Content not found or already reviewed by principal",
    );
  }

  return sendResponse(res, 200, `Content ${normalizedStatus} successfully`, {
    contentId: parsedContentId,
    status: normalizedStatus,
    reason: normalizedStatus === "rejected" ? normalizedReason : null,
    reviewedBy: principal.id,
  });
};

export const getContentListService = async (res, status) => {
  const normalizedStatus = status ? String(status).trim().toLowerCase() : "all";
  const allowedStatuses = ["all", "pending", "approved", "rejected"];

  if (!allowedStatuses.includes(normalizedStatus)) {
    return sendResponse(
      res,
      400,
      "status must be one of: all, pending, approved, rejected",
    );
  }

  const contentList = await getContentForPrincipal(
    normalizedStatus === "all" ? null : normalizedStatus,
  );

  return sendResponse(
    res,
    200,
    "Content fetched successfully",
    {
      filter: normalizedStatus,
      total: contentList.length,
      content: contentList,
    },
  );
};
