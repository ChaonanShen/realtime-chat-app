import React from "react";
import { useAppStore } from "@/store";

function Profile() {
  const { userInfo } = useAppStore();
  return (
    <div>
      Profile: {userInfo?.email}
      <div>Email: {userInfo.email}</div>
      <div>ID: {userInfo.id}</div>
    </div>
  );
}

export default Profile;
