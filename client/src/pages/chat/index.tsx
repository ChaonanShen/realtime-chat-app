import { useAppStore } from "@/store";
import { useEffect } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";

import ChatContainer from "./chat-container";
import ContactsContainer from "./contacts-container";
import EmptyContainer from "./empty-chat-container";

function Chat() {
  const {
    userInfo,
    selectedChatType,
    isUploading,
    isDownloading,
    fileUploadProgress,
    fileDownloadProgress,
  } = useAppStore();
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
      {isUploading && (
        <div className="h-[100vh] w-[100vw] fixed top-0 z-10 left-0 bg-black/80 flex items-center justify-center flex-col gap-5 backdrop-blur-lg">
          <h5 className="text-5xl animate-pulse">Uploading File</h5>
          {fileUploadProgress}%
        </div>
      )}

      {isDownloading && (
        <div className="h-[100vh] w-[100vw] fixed top-0 z-10 left-0 bg-black/80 flex items-center justify-center flex-col gap-5 backdrop-blur-lg">
          <h5 className="text-5xl animate-pulse">Downloading File</h5>
          {fileDownloadProgress}%
        </div>
      )}

      <ContactsContainer />
      {!!selectedChatType ? <ChatContainer /> : <EmptyContainer />}
    </div>
  );
}

export default Chat;
