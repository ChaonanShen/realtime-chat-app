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
  channels: [], // channel群组列表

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

  // 新消息到来，把对应联系人移到directMessagesContacts列表最前面
  addContactInDMContactList: (message) => {
    const dmContacts = get().directMessagesContacts; // 创建directMessagesContacts副本，然后修改后重新设置

    const userId = get().userInfo.id;
    const fromId =
      message.sender._id === userId
        ? message.recipient._id
        : message.sender._id;
    const fromData =
      message.sender._id === userId ? message.recipient : message.sender;

    const data = dmContacts.find((contact) => contact._id === fromId);
    const index = dmContacts.findIndex((contact) => contact._id === fromId);

    if (index !== undefined && index > -1) {
      dmContacts.splice(index, 1); // 移除index位置的1个元素
      dmContacts.unshift(data); // 将这个元素添加到最前面
    } else {
      dmContacts.unshift(fromData); // 如果是新联系人，直接添加到最前面
    }

    set({ directMessagesContacts: dmContacts });
  },

  // 遇到个新消息，就把对应群组channel移到channels列表的最前面
  addChannelInChannelList: (message) => {
    const channels = get().channels; // 创建channels副本，然后修改后重新设置
    const data = channels.find((channel) => channel._id === message.channelId);
    const index = channels.findIndex(
      (channel) => channel._id === message.channelId
    );
    if (data && index !== undefined && index > -1) {
      channels.splice(index, 1); // 移除index位置的1个元素
      channels.unshift(data); // 将这个元素添加到最前面
      set({ channels });
    }
  },
});
