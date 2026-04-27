import jwt from "jsonwebtoken";
import { sendResponse } from "../utils/utils.js";

export const verifyRole = (role) => {
  return (req, res, next) => {
    const token = req.cookies.token;
    if (!token) {
      return sendResponse(res, 401, "Authorization failed");
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;

      if (req.user.role !== role) {
        return sendResponse(res, 403, "Access denied to the resource");
      }

      next();
    } catch (err) {
      return sendResponse(res, 401, "Token is not valid");
    }
  };
};
