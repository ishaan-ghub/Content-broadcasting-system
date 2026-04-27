import "./envConfig.js";
import express from "express";
import cors from "cors";
import authRouter from "../routes/auth.router.js";
import teacherRouter from "../routes/teacher.router.js";
import principalRouter from "../routes/principal.router.js";
import cookieParser from "cookie-parser";

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/auth", authRouter);
app.use("/api/teacher", teacherRouter);
app.use("/api/principal", principalRouter);

const port = process.env.PORT;
app.listen(port, () => {
  console.log(`app is now running on port ${port}`);
});
