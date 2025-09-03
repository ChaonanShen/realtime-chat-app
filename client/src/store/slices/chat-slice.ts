export const createChatSlice = (set, get) => ({
  // message-container中选中某好友，展示相关好友信息和消息
  selectedChatType: undefined, // contact or channel
  selectedChatData: undefined, // 好友（或群组）profile信息
  selectedChatMessages: [], // 我和好友（或群组）之间的消息列表

  // DM中最近收发过消息的联系人
  directMessagesContacts: [], // 联系人列表

  // 在上传/下载的前后修改 - 用于控制上传下载进度的显示
  isUploading: false,
  isDownloading: false,
  fileUploadProgress: 0,
  fileDownloadProgress: 0,

  // channel相关
  channels: [],

  setSelectedChatType: (selectedChatType) => set({ selectedChatType }),
  setSelectedChatData: (selectedChatData) => set({ selectedChatData }),
  setSelectedChatMessages: (selectedChatMessages) =>
    set({ selectedChatMessages }),

  setDirectMessagesContacts: (directMessagesContacts) =>
    set({ directMessagesContacts }),

  setIsUploading: (isUploading) => set({ isUploading }),
  setIsDownloading: (isDownloading) => set({ isDownloading }),
  setFileUploadProgress: (fileUploadProgress) => set({ fileUploadProgress }),
  setFileDownloadProgress: (fileDownloadProgress) =>
    set({ fileDownloadProgress }),

  setChannels: (channels) => set({ channels }),
  // 增加一个channel
  addChannel: (channel) => {
    const channels = get().channels;
    set({ channels: [channel, ...channels] });
  },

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
