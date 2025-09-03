import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import authRoutes from "./routes/AuthRoutes.js";
import contactRoutes from "./routes/ContactRoutes.js";
import messagesRoutes from "./routes/MessagesRoutes.js";

import setupSocket from "./socket.js";
import channelRoutes from "./routes/ChannelRoutes.js";

dotenv.config();

// express 快速构建HTTP服务器、处理请求/响应
const app = express();

const port = process.env.PORT || 3001; // 如果没有设置就默认3001
const databaseURL = process.env.DATABASE_URL;

// 允许跨域请求 不拦截来自origin的methods请求
app.use(
  cors({
    // .env中直接ORIGIN="http://localhost:5173,http://localhost:5174"以逗号分隔
    origin: process.env.ORIGIN.split(","),
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true,
  })
);

// 静态资源托管 允许客户端通过指定的URL路径来访问服务器上某个文件夹里的静态文件
// server会自动创建uploads/profiles文件夹
app.use("/uploads/profiles", express.static("uploads/profiles"));
app.use("/uploads/files", express.static("uploads/files"));

// 自动解析请求头中的Cookie字段，转化为req.cookies对象
app.use(cookieParser());

// 自动解析Content-Type:application/json的请求体
app.use(express.json());

// client端用 api/auth/'authRoutes'访问
app.use("/api/auth", authRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/messages", messagesRoutes);
app.use("/api/channels", channelRoutes);

const server = app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});

setupSocket(server);

// 连接到数据库
mongoose
  .connect(databaseURL)
  .then(() => console.log("DB Connection Successfull"))
  .catch((err) => console.log(err.message));
