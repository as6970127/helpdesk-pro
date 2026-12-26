import ProfileDropdown from "./ProfileDropdown.jsx";
import NotificationBell from "../notifications/NotificationBell.jsx";

function Topbar({ collapsed }) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-800 bg-slate-900 px-6">
      {/* Page Header */}
      <div>
        {collapsed && (
          <h2 className="text-lg font-semibold text-white">HelpDesk Pro</h2>
        )}
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-2">
        {/* Notifications */}
        <NotificationBell />

        {/* User */}
        <ProfileDropdown />
      </div>
    </header>
  );
}

export default Topbar;
