export const createChatSlice = (set, get) => ({
  selectedChatType: undefined, // contact or channel
  selectedChatData: undefined, // 用户profile信息
  selectedChatMessages: [], // 用户消息
  setSelectedChatType: (selectedChatType) => set({ selectedChatType }),
  setSelectedChatData: (selectedChatData) => set({ selectedChatData }),
  setSelectedChatMessages: (selectedChatMessages) =>
    set({ selectedChatMessages }),
  closeChat: () =>
    set({
      selectedChatType: undefined,
      selectedChatData: undefined,
      selectedChatMessages: [],
    }),
});
