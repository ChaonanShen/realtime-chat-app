import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FaPlus } from "react-icons/fa";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import Lottie from "react-lottie";
import { animationDefaultOptions } from "@/lib/utils";
import { apiClient } from "@/lib/api-client";
import { GET_MESSAGES_ROUTE, SEARCH_CONTACTS_ROUTE } from "@/utils/constants";
import { toast } from "sonner";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { HOST } from "@/utils/constants";
import { getColor } from "@/lib/utils";
import { useAppStore } from "@/store";

// 处理新的direct messages
const NewDM = () => {
  const [searchText, setSearchText] = useState("");
  const [openNewContactModal, setOpenNewContactModal] = useState(false);
  const [searchedContacts, setSearchedContacts] = useState([]);
  const {
    userInfo,
    setSelectedChatData,
    setSelectedChatType,
    setSelectedChatMessages,
  } = useAppStore();

  // TODO: 有个奇怪问题，为啥searchTerm不能用searchText替代？我觉得就是同一个东西，但是替换了就会有问题
  const searchContacts = async (searchTerm) => {
    try {
      if (searchTerm.length > 0) {
        const response = await apiClient.post(
          SEARCH_CONTACTS_ROUTE,
          { searchTerm },
          { withCredentials: true }
        );

        if (response.status === 200 && response.data.contacts) {
          setSearchedContacts(response.data.contacts);
        }
      } else {
        setSearchedContacts([]);
      }
    } catch (error) {
      console.log({ error });
      toast.error("Failed to search contacts");
    }
  };

  // 传入对方id
  const getMessage = async (id) => {
    try {
      const response = await apiClient.get(GET_MESSAGES_ROUTE, {
        withCredentials: true,
        params: { id: id },
      });

      if (response.status === 200 && response.data.messages) {
        setSelectedChatMessages(response.data.messages);
      }
    } catch (error) {
      console.log({ error });
      toast.error("Failed to get messages");
    }
  };

  // 点击contact，就打开与该contact的面板
  // 并且获取已有消息列表
  const selectNewContact = (contact) => {
    // console.log({ contact });
    setOpenNewContactModal(false);
    setSelectedChatType("contact");
    setSelectedChatData(contact);
    // 获得messages
    console.log(contact);
    getMessage(contact._id);

    setSearchedContacts([]);
  };

  return (
    <div>
      {/* 点击该面板就会弹出对话 */}
      <Tooltip>
        <TooltipTrigger>
          <FaPlus
            className="text-neutral-400 font-light text-opacity-90 text-start hover:text-neutral-100 cursor-pointer transition-all duration-300"
            onClick={() => setOpenNewContactModal(true)}
          ></FaPlus>
        </TooltipTrigger>
        <TooltipContent className="bg-[#1c1b1e] border-none mb-2 p-3 text-white">
          Select New Contact
        </TooltipContent>
      </Tooltip>

      <Dialog open={openNewContactModal} onOpenChange={setOpenNewContactModal}>
        <DialogContent className="bg-[#181920] border-none text-white w-[400px] h-[400px] flex flex-col">
          <DialogHeader>
            <DialogTitle>Search Contacts</DialogTitle>
            <DialogDescription></DialogDescription>
          </DialogHeader>
          <div>
            <Input
              placeholder="Search Contacts"
              className="rounded-lg p-6 bg-[#2c2e3b] border-none"
              onChange={(e) => {
                setSearchText(e.target.value);
                searchContacts(e.target.value);
              }}
              value={searchText} // controlled input
            />
          </div>
          {searchedContacts.length > 0 && (
            <ScrollArea className="h-[250px]">
              <div className="flex flex-col gap-5">
                {searchedContacts.map((contact, index) => (
                  <div
                    key={index}
                    className="flex gap-3 items-center cursor-pointer"
                    onClick={() => {
                      selectNewContact(contact); // 这个contact表示某个人/某个群组的信息(profile，也就是firstName/lastName/email这些)
                      setSearchText(""); // 选中某个contact时，不光关闭搜索面板，也清除搜索输入框中文字（原本如果不选择，即使关闭搜索面板打开后文字、contacts依然在）
                    }}
                  >
                    <div className="w-12 h-12 relative">
                      {/* searchedContext的展示就跟之前Profile的展示一样，image/firstName/lastName */}
                      {/* TODO: 这里最好在抽象出一个组件来，已经有好几个组件都是直接复制了 - 总归就是有头像显示头像，没头像显示首字符 */}
                      <Avatar className="h-12 w-12 rounded-full overflow-hidden">
                        {contact.image ? (
                          <AvatarImage
                            src={`${HOST}/${contact.image}`} // image就是图像数据，直接传入
                            alt="profile"
                            className="object-cover w-full h-full bg-black rounded-full"
                          />
                        ) : (
                          <div
                            className={`uppercase h-12 w-12 text-lg border-[1px] flex items-center justify-center rounded-full ${getColor(
                              contact.color
                            )}`}
                          >
                            {contact.firstName
                              ? contact.firstName.split("").shift()
                              : contact.email.split("").shift()}
                          </div>
                        )}
                      </Avatar>
                    </div>
                    <div className="flex flex-col">
                      {contact.profileSetup
                        ? `${contact.firstName} ${contact.lastName} ${contact.email}`
                        : `${contact.email}`}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
          {/* 如果没有待搜索项，就像empty-chat那样展示一个图样 */}
          {searchedContacts.length <= 0 && (
            <div className="flex-1 md:flex mt-5 md:mt-0 flex-col justify-center items-center duration-1000 transition-all">
              <Lottie
                isClickToPauseDisabled={true}
                height={120}
                width={120}
                options={animationDefaultOptions}
              />
              <div className="text-opacity-80 text-white flex flex-col gap-5 items-center mt-10 lg:text-2xl text-xl transition-all duration-300 text-center">
                <h3 className="poppins-medium">
                  Welcom to
                  <span className="text-purple-500"> Search Contacts </span>
                </h3>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default NewDM;
