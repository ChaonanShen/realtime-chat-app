import { Router } from "express";
import { verifyToken } from "../middlewares/AuthMiddleware.js";
import { getMessages, uploadFile } from "../controllers/MessagesController.js";
import multer from "multer";

const messagesRoutes = Router();

// 文件都保存到uploads/file目录下
const upload = multer({ dest: "uploads/files" });

messagesRoutes.get("/get-messages", verifyToken, getMessages);
messagesRoutes.post(
  "/upload-file",
  verifyToken,
  upload.single("file"), // multer中一个专门处理单个文件上传的中间件
  uploadFile
);

export default messagesRoutes;
