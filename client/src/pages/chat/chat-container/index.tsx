import MessageContainer from "../message-container";
import MessageBar from "../message-bar";
import ChatHeader from "../chat-header";

const ChatContainer = () => {
  return (
    <div className="fixed top-0 h-[100vh] w-[100vw] bg-[#1c1d25] flex flex-col md:static md:flex-1">
      <ChatHeader></ChatHeader>
      <MessageContainer></MessageContainer>
      <MessageBar></MessageBar>
    </div>
  );
};

export default ChatContainer;
