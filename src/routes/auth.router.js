import express from "express";
import { login, logout, signupUser } from "../controllers/auth.controller.js";
import { verifyRole } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/login", login);
router.post("/signup", signupUser);
router.post("/logout", logout);

export default router;
