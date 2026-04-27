import { sendResponse } from "../utils/utils.js";
import {
  getContentListService,
  reviewContentService,
} from "../services/principal.service.js";

export const reviewContent = async (req, res) => {
  try {
    const { contentId } = req.params;
    return await reviewContentService(res, contentId, req.body, req.user);
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};

export const getContentList = async (req, res) => {
  try {
    const { status } = req.query;
    return await getContentListService(res, status);
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};
