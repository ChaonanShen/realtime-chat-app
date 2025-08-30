import { request, response } from "express";
import User from "../models/UserModel.js";
import jwt from "jsonwebtoken";
import { renameSync, unlinkSync } from "fs";

const maxAge = 3 * 24 * 60 * 60 * 1000; // 3天(ms)

/*
    用户注册请求到来，创建User对象插入数据库，返回个cookie给前端(里面还有个jwt)
    jwt令牌，后续request带上这个token，服务器就能自动识别，从而保持登陆状态
    (但要注意安全，如果token没过期其他人就可以借此冒充用户！)
*/

const createToken = (email, userId) => {
  return jwt.sign({ email, userId }, process.env.JWT_KEY, {
    expiresIn: maxAge,
  });
};

/*
  http状态码
    200 请求成功 （这里用于登录login成功）
    201 资源创建成功（这里用于用户注册signup成功）
    400 请求参数错误（这里用于email/password未提供）
    401 密码错误（身份认证错误）
    404 服务器未找到对应资源，可能是URL错误或资源已删除（这里用于用户未找到）
    409 请求本身没问题，但和服务器已有数据或状态发生冲突（这里用于用户名重复）
    500 服务器内部错误
*/

export const signup = async (request, response, next) => {
  try {
    const { email, password } = request.body;
    if (!email || !password) {
      return response.status(400).send("Email and Password are required");
    }

    const user = await User.create({ email, password });
    // 创建一个加密的，有时效性的身份凭证 jwt token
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
    // mongodb这边把duplicate key的问题也通过throw方式抛异常
    console.log({ error });
    if (error.code === 11000) {
      return response.status(409).send("Email already exists");
    }
    return response.status(500).send("Internal Server Error");
  }
};

export const login = async (request, response, next) => {
  try {
    const { email, password } = request.body;
    if (!email || !password) {
      return response.status(400).send("Email and Password are required");
    }

    // 其实是findOne({email: email})   ES6简写允许当变量名和属性名相同时只写查询对象
    const user = await User.findOne({ email });
    console.log(request.body);
    console.log(user);
    if (!user) {
      return response.status(404).send("User not found");
    }

    const isMatch = await user.comparePassword(password);
    console.log(isMatch);
    if (!isMatch) {
      return response.status(401).send("Incorrect password");
    }

    response.cookie("jwt", createToken(user.email, user.id), {
      maxAge,
      secure: true,
      sameSite: "None",
    });

    // 登录是返回user所有内容
    return response.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        profileSetup: user.profileSetup,
        firstName: user.firstName,
        lastName: user.lastName,
        image: user.image,
        color: user.color,
      },
    });
  } catch (error) {
    console.log({ error });
    return response.status(500).send("Internal Server Error");
  }
};

export const getUserInfo = async (request, response, next) => {
  try {
    // 特别注意，express的request原本没有user，是在verifyToken里加的
    const userId = request.userId;
    // 注意这个userId是当时插入时mongodb生成的，所以能直接用mgdb原生findById查询
    const user = await User.findById(userId);

    return response.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        profileSetup: user.profileSetup,
        firstName: user.firstName,
        lastName: user.lastName,
        image: user.image,
        color: user.color,
      },
    });
  } catch (error) {
    console.log({ error });
    return response.status(500).send("Internal Server Error");
  }
};

export const updateProfile = async (request, response, next) => {
  try {
    const userId = request.userId;
    const { firstName, lastName, color } = request.body;
    if (!firstName || !lastName || color === undefined) {
      // 注意不能直接!color，因为可能是0
      return response
        .status(400)
        .send("firstName, lastName and color are required");
    }

    const user = await User.findByIdAndUpdate(
      userId,
      {
        firstName,
        lastName,
        color,
        profileSetup: true,
      },
      { new: true, runValidators: true }
    );

    return response.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        profileSetup: user.profileSetup,
        firstName: user.firstName,
        lastName: user.lastName,
        image: user.image,
        color: user.color,
      },
    });
  } catch (error) {
    console.log({ error });
    return response.status(500).send("Internal Server Error");
  }
};

export const addProfileImage = async (request, response, next) => {
  try {
    const userId = request.userId;
    const file = request.file;

    if (!file) {
      return response.status(400).send("Image file is required");
    }

    const date = Date.now();
    let fileName = "uploads/profiles/" + date + "-" + file.originalname;
    renameSync(request.file.path, fileName);

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { image: fileName },
      { new: true, runValidators: true }
    );

    return response.status(200).json({
      image: updatedUser.image,
    });
  } catch (error) {
    console.log({ error });
    return response.status(500).send("Internal Server Error");
  }
};

export const removeProfileImage = async (request, response, next) => {
  try {
    const userId = request.userId;
    const user = await User.findById(userId); // 读取mongodb

    if (!user) {
      return response.status(404).send("User not found");
    }

    if (user.image) {
      unlinkSync(user.image);
    }

    user.image = null;
    await user.save(); // 保存回数据库

    return response.status(200).send("Profile image removed successfully");
  } catch (error) {
    console.log({ error });
    return response.status(500).send("Internal Server Error");
  }
};

export const logout = (request, response, next) => {
  try {
    response.cookie("jwt", "", {
      maxAge: 1,
      secure: true,
      sameSite: "None",
    });
    return response.status(200).send("Logout successful");
  } catch (error) {
    console.log({ error });
    return response.status(500).send("Internal Server Error");
  }
};
