import express from "express";
import { sendResponse } from "../utils/utils.js";
import { loginUser, signup } from "../services/auth.service.js";

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    return await loginUser(res, email, password);
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};

export const signupUser = async (req, res) => {
  try {
    const { email, password, name, role } = req.body;
    return await signup(res, email, password, name, role);
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};

export const logout = (_req, res) => {
  try {
    res.clearCookie("token");
    return sendResponse(res, 200, "successfully logged out");
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};
