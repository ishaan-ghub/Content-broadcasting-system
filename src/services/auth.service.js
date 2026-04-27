import { createUser, getUserWithEmail } from "../models/user.model.js";
import { sendResponse, setAuthToken } from "../utils/utils.js";
import bcrypt from "bcrypt";

export async function loginUser(res, email, password) {
  const user = await getUserWithEmail(email);
  if (!user) {
    return sendResponse(res, 400, "User not found");
  }
  const correctPass = await bcrypt.compare(password, user.password_hash);
  if (!correctPass) {
    return sendResponse(res, 400, "Incorrect password");
  }
  const data = { id: user.id, email: email, role: user.role };
  setAuthToken(data, "1hr", res);
  return sendResponse(res, 200, "logged in successfully", data);
}

export async function signup(res, email, password, name, role) {
  try {
    if (!email.trim() || !password.trim() || !role.trim() || !name.trim() ) {
      return sendResponse(res, 400, "required fields are empty");
    }
    const roles = ["teacher", "principal"];
    if (!roles.includes(role.trim())) {
      return sendResponse(res, 400, "Invalid role provided");
    }
    const hashedpass = await bcrypt.hash(password, 10);
    const exists = await getUserWithEmail(email);
    if (exists) {
      return sendResponse(res, 400, "user already exists");
    }
    const user = await createUser(email, hashedpass, name, role);
    const data = { id: user.insertId, email: email, name: name, role: role };
    if (data) {
      setAuthToken(data, "1hr", res);
      return sendResponse(res, 201, "User registered successfully", data);
    }
  } catch (error) {
    if (error.message?.includes("valid_email")) {
      return sendResponse(res, 400, "Invalid email entered");
    }
    return sendResponse(res, 500, error.message);
  }
}
