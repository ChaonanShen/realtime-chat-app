import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Auth from "./pages/auth";
import Chat from "./pages/chat";
import Profile from "./pages/profile";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/profile" element={<Profile />} />
        
        <Route path="*" element={<Navigate to="/auth" />} />{" "}
        {/* 其他未知页面都会导向auth认证 */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
