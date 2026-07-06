import { Outlet, createBrowserRouter } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { CoursePage } from "../pages/CoursePage";
import { DashboardPage } from "../pages/DashboardPage";
import { DirectMessageDetailPage } from "../pages/DirectMessageDetailPage";
import { DirectMessagesPage } from "../pages/DirectMessagesPage";
import { GuidedHelpPage } from "../pages/GuidedHelpPage";
import { JournalPage } from "../pages/JournalPage";
import { LandingPage } from "../pages/LandingPage";
import { LoginPage } from "../pages/LoginPage";
import { ProfilePage } from "../pages/ProfilePage";
import { RegisterPage } from "../pages/RegisterPage";
import { TopicsPage } from "../pages/TopicsPage";
import { AppContexts } from "./contexts";

function Root() {
  return (
    <AppContexts>
      <Outlet />
    </AppContexts>
  );
}

export const router = createBrowserRouter([
  {
    element: <Root />,
    children: [
      { path: "/", element: <LandingPage /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
      {
        path: "/app",
        element: <AppShell />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: "messages", element: <DirectMessagesPage /> },
          { path: "messages/:id", element: <DirectMessageDetailPage /> },
          { path: "topics", element: <TopicsPage /> },
          { path: "course", element: <CoursePage /> },
          { path: "journal", element: <JournalPage /> },
          { path: "guided-help", element: <GuidedHelpPage /> },
          { path: "profile", element: <ProfilePage /> },
        ],
      },
    ],
  },
]);
