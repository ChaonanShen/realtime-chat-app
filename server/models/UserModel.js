import mongoose from "mongoose";
import { compare, genSalt, hash } from "bcrypt";

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, "Email is Required"],
    unique: true, // 确实唯一性是数据库层面该做的，而不是前端或后端去做
  },
  password: {
    type: String,
    required: [true, "Password is Required"],
  },
  firstName: {
    type: String,
    required: false,
  },
  lastName: {
    type: String,
    required: false,
  },
  image: {
    type: String,
    required: false,
  },
  color: {
    type: Number,
    required: false,
  },
  profileSetup: {
    type: Boolean,
    required: false,
  },
});

// 保存User进mongodb前自动对密码哈希加密
userSchema.pre("save", async function (next) {
  const salt = await genSalt();
  this.password = await hash(this.password, salt);
  next();
});

/* 
  之前怀疑过为啥bcrypt.compare会知道password如何加密的
  其实是hash结果中会保存salt/cost/算法版本等
  所以compare只需将candidatePassword重新按照同样算法hash一遍即可
*/
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await compare(candidatePassword, this.password)
};

// 按照userSchema生成mongodb的collection （mongodb的collection就类似SQL的table）
const User = mongoose.model("Users", userSchema);

export default User;
