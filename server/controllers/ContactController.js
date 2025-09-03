import { request, response } from "express";
import User from "../models/UserModel.js";
import Message from "../models/MessagesModel.js";
import mongoose from "mongoose";

// 根据一个字符串搜索联系人列表
export const searchContacts = async (request, response, next) => {
  try {
    const { searchTerm } = request.body;
    if (!searchTerm) {
      // undefined/null取反都是true
      return response.status(400).send("searchTerm is required");
    }

    // 安全转义处理 确保用户输入的搜索词不会被误解为正则表达式的元字符，从而提高应用的安全性
    const sanitizedSearchTerm = searchTerm.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );
    const regex = new RegExp(searchTerm, "i"); // i表示不区分大小写
    const contacts = await User.find({
      // 查找不是当前用户，且firstName/lastName/email中包含所查找内容的
      $and: [
        { _id: { $ne: request.userId } },
        { $or: [{ firstName: regex }, { lastName: regex }, { email: regex }] },
      ],
    });

    return response.status(200).json({ contacts });
  } catch (error) {
    console.log(error);
    return response.status(500).send("Internal Server Error");
  }
};

// 按照消息最近发送顺序 返回contact联系人列表
export const getContactsForDMList = async (request, response, next) => {
  try {
    let { userId } = request; // 把request中userId成员赋值给userId变量
    userId = new mongoose.Types.ObjectId(userId);

    // aggregation pipeline是通过一系列有序阶段对数据进行处理
    const contacts = await Message.aggregate([
      {
        // 筛选出userId发送或者接收的数据
        $match: {
          $or: [{ sender: userId }, { recipient: userId }],
        },
      },
      {
        $sort: { timestamp: -1 },
      },
      {
        // 就是将对话按照对方id分组(例如我发给A和A发给我的都分到A组)
        // 消息已经倒序排列过，所以取出第一条时间戳就是该组通信最新消息时间
        $group: {
          _id: {
            $cond: {
              if: { $eq: ["$sender", userId] },
              then: "$recipient",
              else: "$sender",
            },
          },
          lastMessgeTime: { $first: "$timestamp" },
        },
      },
      {
        // 跟User表作左外连接，获取信息，之后可以用contactInfo.firstName/contactInfo.email这样访问User信息
        $lookup: {
          from: "users", // 注意，mongoose.model("User", userSchema)这样定义的模型名，mongodb自动把集合名转为小写复数的users
          localField: "_id",
          foreignField: "_id",
          as: "contactInfo",
        },
      },
      {
        $unwind: "$contactInfo",
      },
      {
        $project: {
          _id: 1,
          lastMessageTime: 1,
          email: "$contactInfo.email",
          firstName: "$contactInfo.firstName",
          lastName: "$contactInfo.lastName",
          image: "$contactInfo.image",
          color: "$contactInfo.color",
        },
      },
      {
        $sort: { lastMessageTime: -1 },
      },
    ]);

    // console.log({ contacts });

    return response.status(200).json({ contacts });
  } catch (error) {
    console.log({ error });
    return response.status(500).send("Internal Server Error");
  }
};

// 推荐重点阅读下mongodb文档的query documents和aggregation pipeline

export const getAllContacts = async (request, response, next) => {
  try {
    const users = await User.find(
      { _id: { $ne: request.userId } }, // 所有非自身的联系人
      "firstName lastName email _id profileSetup"
    );
    const contacts = users.map((user) => ({
      label: user.profileSetup
        ? `${user.firstName} ${user.lastName} ${user.email}`
        : `${user.email}`,
      value: user._id,
    }));

    return response.status(200).json({ contacts });
  } catch (error) {
    console.log({ error });
    return response.status(500).send("Internal Server Error");
  }
};
