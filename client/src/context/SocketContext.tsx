import { useAppStore } from "@/store";
import { createContext, useContext, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { HOST } from "@/utils/constants";

const SocketContext = createContext(null);

export const useSocket = () => {
  return useContext(SocketContext);
};

export const SocketProvider = ({ children }) => {
  const socket = useRef();
  const { userInfo } = useAppStore();

  useEffect(() => {
    if (userInfo) {
      socket.current = io(HOST, {
        withCredentials: true,
        // server端通过socket.handshake.query.userId调用
        query: {
          userId: userInfo.id,
        },
      });

      socket.current.on("connect", () => {
        console.log("Connected to socket server");
      });

      const handleReceiveMessage = (message) => {
        const {
          selectedChatData,
          selectedChatType,
          addMessage,
          addContactInDMContactList,
        } = useAppStore.getState();

        // selectedChatData是当前已打开的面板 好友profile信息 - 也就是说只接受打开面板的消息，其他消息不实时显示
        // selectedChatType不为undefined说明当前已经打开一个好友的界面

        // selectedChatData._id === message.sender._id表示好友发来的消息
        // selectedChatData._id === message.recipient._id表示我发给好友的消息（server收到我发对方的消息后，仍会转发给我）
        if (
          !!selectedChatType &&
          (selectedChatData._id === message.sender._id ||
            selectedChatData._id === message.recipient._id)
        ) {
          // console.log("message rcv", message);
          addMessage(message);
        }

        addContactInDMContactList(message);
      };

      const handleReceiveChannelMessage = (message) => {
        const {
          selectedChatData,
          selectedChatType,
          addMessage,
          addChannelInChannelList,
        } = useAppStore.getState();

        // 如果当前打开群消息面板就是消息所在群，就直接添加并展示
        if (!!selectedChatType && selectedChatData._id === message.channelId) {
          // console.log("channel message rcv", message);
          addMessage(message);
        }
        addChannelInChannelList(message);
      };

      // server端是io.to(recipientSocketId).emit("receiveMessage", messageData);
      // 接收点对点消息 messageData就是一条数据库MessagesModel的一条消息
      socket.current.on("receiveMessage", handleReceiveMessage);

      // server端是
      // 接收群消息
      socket.current.on("receiveChannelMessage", handleReceiveChannelMessage);

      return () => {
        socket.current.disconnect();
      };
    }
  }, [userInfo]);

  return (
    <SocketContext.Provider value={socket.current}>
      {children}
    </SocketContext.Provider>
  );
};
