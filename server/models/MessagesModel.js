import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  // sender只能一个，recipient可能多个
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // id就是user表的id
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: false,
  },

  messageType: { type: String, enum: ["text", "file"], required: true },
  content: {
    type: String,
    required: function () {
      return this.messageType === "text"; // 只有文字消息要求有content，文件类型不需要
    },
  },
  fileUrl: {
    type: String,
    required: function () {
      return this.messageType === "file";
    },
  },
  timestamp: { type: Date, default: Date.now },
});

const Message = mongoose.model("Message", messageSchema);

export default Message;
