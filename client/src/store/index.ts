import { create } from "zustand";
import { createAuthSlice } from "./slices/auth-slice";
import { createChatSlice } from "./slices/chat-slice";

/*
自制hook
useState管理组件内部状态
useAppStore管理跨组件的全局状态
当一个组件通过useAppStore修改了状态，其他所有使用useAppStore订阅了该状态的组件都会自动重新渲染

这里useAppStore调用createAuthSlice，其实创建了client端的全局变量userInfo，在auth/profile/chat等阶段都可以直接使用
...表示展开参数或返回值
*/
export const useAppStore = create()((...a) => ({
  ...createAuthSlice(...a),
  ...createChatSlice(...a),
}));
