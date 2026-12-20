import Login from "./pages/login/Login";
import Register from "./pages/register/Register";
import Home from "./pages/home/Home";
import Profile from "./pages/profile/Profile";
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
  useLocation,
} from "react-router-dom";
import NavBar from "./components/navBar/NavBar";
import LeftBar from "./components/leftBar/LeftBar";
import RightBar from "./components/rightBar/RightBar";
import "./style.scss";
import "./global.scss";
import { useContext } from "react";
import { DarkModeContext } from "./context/darkModeContext";
import { AuthContext } from "./context/authContext";
import { ChatContext } from "./context/chatContext";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./queryClient";
import ChatMessage from "./pages/chatMessage/ChatMessage";
import Gallery from "./pages/gallery/Gallery";
import Friends from "./pages/friends/Friends";

// Everything below is created once, outside any component. Created inside
// App, as before, each change to the logged-in user or the theme made a new
// router and layout, and React rebuilt the whole page: open dialogs closed,
// typed text was lost and every list loaded again.

// The frame around every page for logged-in users: the menu on the left, the
// page, and suggestions and recent chats on the right. Phones get a top bar
// and a tab bar instead of the menu. The Messages page fills the screen
// beside a folded menu, with no column on the right; on phones, an open
// conversation ("chat-open") hides the bars and gets the whole screen.
const Layout = () => {
  const { data: chat } = useContext(ChatContext);
  const page = useLocation().pathname.split("/")[1] || "home";
  const onChat = page === "chat";

  return (
    <div className={`app on-${page}${onChat && chat.chatId ? " chat-open" : ""}`}>
      <NavBar />
      <LeftBar compact={onChat} />
      <main className="main">
        <div className="page">
          <Outlet />
        </div>
        {!onChat && <RightBar />}
      </main>
    </div>
  );
};

const ProtectedRoute = ({ children }) => {
  const { currentUser } = useContext(AuthContext);
  return currentUser ? children : <Navigate to="/login" />;
};

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      { path: "/", element: <Home /> },
      { path: "/profile/:id", element: <Profile /> },
      { path: "/chat", element: <ChatMessage /> },
      { path: "/gallery/:id", element: <Gallery /> },
      { path: "/friends/:id", element: <Friends /> },
    ],
  },
  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },
]);

// Every page, logged in or not, gets the chosen theme (System, Light or
// Dark). The router stays the same object when it changes, so nothing is
// rebuilt. Dialogs add the class again, as they open outside this.
function App() {
  const { darkMode } = useContext(DarkModeContext);
  return (
    <QueryClientProvider client={queryClient}>
      <div className={`theme-${darkMode ? "dark" : "light"}`}>
        <RouterProvider router={router} />
      </div>
    </QueryClientProvider>
  );
}

export default App;
