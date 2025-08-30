import User from "../models/UserModel.js";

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
