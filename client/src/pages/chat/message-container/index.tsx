import { useAppStore } from "@/store";
import { useEffect, useRef } from "react";
import moment from "moment";
import { apiClient } from "@/lib/api-client";
import { GET_MESSAGES_ROUTE } from "@/utils/constants";

/*
  业务逻辑：
    new-dm中获取contact以及相关消息(存储在useAppStore中)
    这里取出消息渲染
*/

const MessageContainer = () => {
  const scrollRef = useRef();
  const {
    selectedChatType,
    selectedChatData,
    selectedChatMessages,
    setSelectedChatMessages,
    userInfo,
  } = useAppStore();

  // TODO: 似乎应该移到<Chat>中，毕竟这个在message-container和contacts-container里都有使用
  // 每次selectedChatData/Type变化和setSelectedChatMessage调用，就获取下该contact的所有消息
  // 有多个用的地方，比如DM里contact列表和搜索contact列表，都需要选中某个contact后获取相关消息
  useEffect(() => {
    // 传入对方id
    const getMessage = async () => {
      try {
        const response = await apiClient.get(GET_MESSAGES_ROUTE, {
          withCredentials: true,
          params: { id: selectedChatData._id },
        });

        if (response.status === 200 && response.data.messages) {
          setSelectedChatMessages(response.data.messages);
        }
      } catch (error) {
        console.log({ error });
      }
    };

    if (selectedChatData._id) {
      if (selectedChatType === "contact") getMessage();
    }
  }, [selectedChatData, selectedChatType, setSelectedChatMessages]);

  // 每次有新消息就重新渲染MessageContainer
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [selectedChatMessages]);

  const renderMessages = () => {
    let lastDate = null;
    return selectedChatMessages.map((message, index) => {
      const messageDate = moment(message.timestamp).format("YYYY-MM-DD");
      // 非常有函数式编程的感觉 - 不对，lastDate似乎是个循环变量！这个map必须迭代执行
      const showDate = messageDate !== lastDate; // 如果就是今天的，就不需要显示时间
      lastDate = messageDate;

      return (
        <div key={index}>
          {showDate && (
            <div className="text-center text-grap-500 my-2">
              {moment(message.timestamp).format("LL")}
            </div>
          )}
          {selectedChatType === "contact" && renderDMMessages(message)}
        </div>
      );
    });
  };

  const renderDMMessages = (message) => (
    <div
      className={`${
        message.sender === selectedChatData._id ? "text-left" : "text-right" // 好友消息靠左
      }`}
    >
      {/* 显示text类型消息 */}
      {message.messageType === "text" && (
        <div
          className={`
        ${
          message.sender !== selectedChatData._id
            ? "bg-[#8417ff]/5 text-[#8417ff]/90 border-[#8417ff]/50"
            : "bg-[#2a2b33]/5 text-white/80 border-[#ffffff]/20"
        } border inline-block p-4 rounded my-1 max-w-[50%] break-words`}
        >
          {message.content}
        </div>
      )}
      <div className="text-xs text-gray-600">
        {moment(message.timestamp).format("LT")}
      </div>
    </div>
  );

  return (
    <div className="flex-1 overflow-y-auto scrollbar-hidden p-4 px-8 md:w-[65vw] lg:w-[70vw] xl:w-[80vw] w-full">
      {renderMessages()}
      <div ref={scrollRef} />
    </div>
  );
};

export default MessageContainer;
