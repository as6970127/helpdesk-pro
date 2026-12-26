import {
  LayoutDashboard,
  Ticket,
  Users,
  Tags,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  // ClipboardList,
} from "lucide-react";
import { useSelector } from "react-redux";
import { NavLink } from "react-router-dom";

function Sidebar({ collapsed, setCollapsed }) {
  const currentUser = useSelector((store) => store.auth.user);

  const navigationItems = [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Tickets",
      path: "/tickets",
      icon: Ticket,
    },
    {
      label: "Reopen Requests",
      path: "/reopen-requests",
      icon: RotateCcw,
      roles: ["Admin", "Support Agent"],
    },
    {
      label: "Users",
      path: "/users",
      icon: Users,
      roles: ["Admin", "Support Agent"],
    },
    {
      label: "Categories",
      path: "/categories",
      icon: Tags,
      roles: ["Admin", "Support Agent"],
    },
    {
      label: "Reports",
      path: "/reports",
      icon: BarChart3,
    },
    {
      label: "Settings",
      path: "/settings",
      icon: Settings,
    },
  ];

  const visibleNavItems = navigationItems.filter((item) => {

    // Show role-restricted navigation items only to allowed roles.
    if (item.roles && !item.roles.includes(currentUser?.role)) {
      return false;
    }
    return true;
  });

  return (
    <aside
      className={`relative flex h-screen shrink-0 flex-col border-r border-slate-800 bg-slate-900 transition-[width] duration-300 ease-in-out ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Logo */}
      <div
        className={`flex h-16 items-center border-b border-slate-800 ${
          collapsed ? "justify-center px-3" : "justify-between px-6"
        }`}
      >
        <div
          className={`overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out ${
            collapsed ? "w-0 opacity-0" : "w-auto opacity-100"
          }`}
        >
          <h1 className="text-xl font-bold text-white">HelpDesk Pro</h1>
        </div>

        <button
          type="button"
          onClick={() => setCollapsed((previous) => !previous)}
          className={`flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-800 hover:text-white ${
            collapsed ? "absolute right-5 top-3" : ""
          }`}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className={`flex-1 space-y-1 ${collapsed ? "p-3" : "p-4"}`}>
        {visibleNavItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center rounded-lg text-sm font-medium transition-all duration-300 ease-in-out ${
                  collapsed ? "justify-center px-3 py-3" : "gap-3 px-4 py-3"
                } ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon size={20} />
              <span
                className={`overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out ${
                  collapsed ? "w-0 opacity-0" : "w-auto opacity-100"
                }`}
              >
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
