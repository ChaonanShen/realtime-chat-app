import mongoose from "mongoose";

/**
 * 里面的用户是User表成员，消息是Message表成员
 */
const channelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  members: [{ type: mongoose.Schema.ObjectId, ref: "User", required: true }],
  admin: { type: mongoose.Schema.ObjectId, ref: "User" },
  messages: [
    {
      type: mongoose.Schema.ObjectId,
      ref: "Message", // 消息具体内容仍然保存在Message表，但channel表记录自身有哪些消息
      required: false,
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now(),
  },
  updatedAt: {
    type: Date,
    default: Date.now(),
  },
});

// 每次保存一条数据就更新下时间
channelSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

channelSchema.pre("findOneAndUpdate", function (next) {
  this.set({ updatedAt: Date.now() });
  next();
});

const Channel = mongoose.model("Channel", channelSchema);

export default Channel;
