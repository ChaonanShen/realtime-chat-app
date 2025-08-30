import { useAppStore } from "@/store";
import React, { useEffect } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";

import ChatContainer from "./chat-container";
import ContactsContainer from "./contacts-container";
import EmptyContainer from "./empty-chat-container";

function Chat() {
  const { userInfo, selectedChatType } = useAppStore();
  const navigate = useNavigate();
  useEffect(() => {
    if (!userInfo) {
      toast.error("Please log in first");
      navigate("/auth");
    } else if (!userInfo.profileSetup) {
      toast.error("Please complete your profile setup");
      navigate("/profile"); // 卧槽，之前这里搞错成了/auth，结果造成一直在/auth和/chat之间跳转奇观！
    }
  }, [userInfo, navigate]);

  return (
    <div className="flex h-[100vh] text-white overflow-hidden">
      <ContactsContainer />
      {!!selectedChatType ? <ChatContainer /> : <EmptyContainer />}
    </div>
  );
}

export default Chat;
