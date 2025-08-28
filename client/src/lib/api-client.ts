import axios from "axios";
import {HOST} from "@/utils/constants"

// 发送HTTP请求
export const apiClient = axios.create({
    baseURL: HOST,
})