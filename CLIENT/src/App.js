import Login from "./pages/login/Login";
import Register from "./pages/register/Register";
import Home from "./pages/home/Home";
import Profile from "./pages/profile/Profile";
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
} from "react-router-dom";
import NavBar from "./components/navBar/NavBar";
import LeftBar from "./components/leftBar/LeftBar";
import RightBar from "./components/rightBar/RightBar";
import "./style.scss";
import "./global.scss";
import { useContext, useState } from "react";
import { DarkModeContext } from "./context/darkModeContext";
import { AuthContext } from "./context/authContext";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./queryClient";
import ChatMessage from "./pages/chatMessage/ChatMessage";
import Gallery from "./pages/gallery/Gallery";
import Friends from "./pages/friends/Friends";

// Everything below is created once, outside any component. Created inside
// App, as before, each change to the logged-in user or dark mode made a new
// router and layout, and React rebuilt the whole page: open dialogs closed,
// typed text was lost and every list loaded again.

// The frame around every page for logged-in users: top bar, menus, and the
// page itself in the middle.
const Layout = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [side, setSide] = useState(false);

  return (
    <div className={`theme-${darkMode ? "dark" : "light"}`}>
      <NavBar toggleSide={() => setSide((open) => !open)} />
      <div style={{ display: "flex" }}>
        <LeftBar side={side} />
        <div className="page" style={{ flex: 6 }}>
          <Outlet />
        </div>
        <RightBar />
      </div>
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

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}

export default App;
