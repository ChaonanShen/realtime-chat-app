export const createChatSlice = (set, get) => ({
  // message-container中选中某好友，展示相关好友信息和消息
  selectedChatType: undefined, // contact or channel
  selectedChatData: undefined, // 好友（或群组）profile信息
  selectedChatMessages: [], // 我和好友（或群组）之间的消息列表
  
  // DM中最近收发过消息的联系人
  directMessagesContacts: [], // 联系人列表
  
  setSelectedChatType: (selectedChatType) => set({ selectedChatType }),
  setSelectedChatData: (selectedChatData) => set({ selectedChatData }),
  setSelectedChatMessages: (selectedChatMessages) =>
    set({ selectedChatMessages }),

  setDirectMessagesContacts: (directMessagesContacts) =>
    set({ directMessagesContacts }),
  
  closeChat: () =>
    set({
      selectedChatType: undefined,
      selectedChatData: undefined,
      selectedChatMessages: [],
    }),

  // 向selectedChatMessages消息列表添加一条消息
  addMessage: (message) => {
    const selectedChatMessages = get().selectedChatMessages;
    const selectedChatType = get().selectedChatType;

    set({
      selectedChatMessages: [
        ...selectedChatMessages,
        {
          ...message,
          recipient:
            selectedChatType === "channel"
              ? message.recipient
              : message.recipient._id,
          sender:
            selectedChatType === "channel"
              ? message.sender
              : message.sender._id,
        },
      ],
    });
  },
});
