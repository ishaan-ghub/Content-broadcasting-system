import jwt from "jsonwebtoken";

export const sendResponse = (res, statusCode, message, data = null) => {
  return res.status(statusCode).json({
    status: statusCode,
    message,
    data,
  });
};

export function setAuthToken(userData, expiry, res) {
  let jwtsecret = process.env.JWT_SECRET;
  let token = jwt.sign(userData, jwtsecret, { expiresIn: expiry });
  res.cookie("token", token);
}
