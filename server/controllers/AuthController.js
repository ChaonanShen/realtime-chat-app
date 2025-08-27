import User from "../models/UserModel.js";
import jwt from "jsonwebtoken";

const maxAge = 3 * 24 * 60 * 60 * 1000; // 3天(ms)

/*
    用户注册请求到来，创建User对象插入数据库，返回个cookie给前端(里面还有个jwt)
    jwt令牌，后续request带上这个token，服务器就能自动识别，从而保持登陆状态
    (但要注意安全，如果token没过期其他人就可以借此冒充用户！)
*/

const createToken = (email, userId) => {
  return jwt.sign({ email, userId }, process.env.JWT_KEY, { expiresIn: maxAge });
};

export const signup = async (request, response, next) => {
  try {
    const { email, password } = request.body;
    if (!email || !password) {
      return response.status(400).send("Email and Password are required");
    }

    const user = await User.create({ email, password });
    response.cookie("jwt", createToken(user.email, user.id), {
      maxAge,
      secure: true,
      sameSite: "None",
    });

    return response.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        profileSetup: user.profileSetup,
      },
    });
  } catch (error) {
    console.log({ error });
    return response.status(500).send("Internal Server Error");
  }
};
