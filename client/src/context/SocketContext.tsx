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
  const { userInfo, addMessage } = useAppStore();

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

      const handleReceiveMessage = (messageData) => {
        const { selectedChatData, selectedChatType } = useAppStore.getState();

        // contact是选中的好友,selectedChatData是好友profile信息
        // TODO: 我感觉有点问题，||左边是好友发送给我的消息(server通过io.to转发)
        // 但||右边似乎是所有发送给好友的消息，不光是我，其他人发给好友的消息似乎也会取出来

        if (
          !!selectedChatType &&
          (selectedChatData._id === messageData.sender._id ||
            selectedChatData._id === messageData.recipient._id)
        ) {
          console.log("message rcv", messageData);
          addMessage(messageData);
        }
      };

      // server端是io.to(recipientSocketId).emit("receiveMessage", messageData);
      // messageData就是一条数据库MessagesModel的一条消息
      socket.current.on("receiveMessage", handleReceiveMessage);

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
