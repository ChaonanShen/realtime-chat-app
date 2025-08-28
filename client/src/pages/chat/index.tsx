import { useAppStore } from "@/store";
import React, { useEffect } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";

function Chat() {
  const { userInfo } = useAppStore();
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

  return <div>Chat</div>;
}

export default Chat;
