import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar.jsx";
import Topbar from "./Topbar.jsx";

import { getUserSettings } from "../../services/userService.js";
import { setSettings } from "../../redux/slices/settingsSlice.js";

function AppLayout() {
  const dispatch = useDispatch();
  const compactMode = useSelector((store) => store.settings.compactMode);
  const [collapsed, setCollapsed] = useState(window.innerWidth < 1024);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setCollapsed(true);
      } else {
        setCollapsed(false);
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    const loadUserSettings = async () => {
      try {
        const response = await getUserSettings();

        if (response.settings) {
          dispatch(setSettings(response.settings));
        }
      } catch (error) {
        console.error("Failed to load user settings:", error);
      }
    };

    loadUserSettings();
  }, [dispatch]);

  return (
    <div className="h-screen overflow-hidden bg-slate-950 text-white">
      <div className="flex h-screen min-w-0">
        <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <Topbar collapsed={collapsed} />

          <div
            className={`custom-scrollbar min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden ${
              compactMode ? "p-4" : "p-6"
            }`}
          >
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
