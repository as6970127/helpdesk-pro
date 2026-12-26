import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, User } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { logout } from "../../redux/slices/authSlice.js";

function ProfileDropdown() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth.user);

  const [isOpen, setIsOpen] = useState(false);

  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    dispatch(logout());

    toast.success("Logged out successfully");

    navigate("/login", { replace: true });
  };

  const handleProfile = () => {
    setIsOpen(false);
    navigate("/profile");
  };

  return (
    <div ref={dropdownRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className="flex items-center gap-3 rounded-lg px-2 py-1.5 transition hover:bg-slate-800"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
          {user?.full_name?.charAt(0)?.toUpperCase() || "U"}
        </div>

        <div className="hidden text-left sm:block">
          <p className="text-sm font-medium text-white">
            {user?.full_name || "User"}
          </p>

          <p className="text-xs text-slate-400">{user?.role || "User"}</p>
        </div>

        <ChevronDown
          size={16}
          className={`text-slate-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-slate-700 bg-slate-900 p-2 shadow-xl">
          <div className="border-b border-slate-800 px-3 py-3">
            <p className="text-sm font-medium text-white">
              {user?.full_name || "User"}
            </p>

            <p className="mt-1 truncate text-xs text-slate-400">
              {user?.email || ""}
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleProfile}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              <User size={18} />

              <span>Profile</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-400 transition hover:bg-red-500/10"
            >
              <LogOut size={18} />

              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfileDropdown;
