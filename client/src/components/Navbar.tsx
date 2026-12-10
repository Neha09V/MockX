
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {  Coins, LogOut } from "lucide-react";
import logo from"../assets/Mock.png";

import {
  clearAuthSession,
  getStoredUser,
  type StoredUser,
} from "../utils/api";

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<StoredUser | null>(() => getStoredUser());

  useEffect(() => {
    const syncUser = () => setUser(getStoredUser());
    syncUser();
    window.addEventListener("auth-change", syncUser);
    window.addEventListener("storage", syncUser);
    return () => {
      window.removeEventListener("auth-change", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, [pathname]);

  const handleSignOut = () => {
    clearAuthSession();
    setUser(null);
    navigate("/auth");
  };

  const getInitials = (fullName: string) =>
    fullName
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  const linkClass = (path: string) =>
    `px-4 py-2 rounded-full text-sm font-medium transition ${
      pathname === path
        ? "bg-[#112422]/8 text-[#112422] font-semibold"
        : "text-[#4e6764] hover:text-[#112422] hover:bg-[#112422]/5"
    }`;

  return (
    <header className="sticky top-4 z-50 px-6 flex justify-center">
      <nav className="w-full max-w-5xl px-5 py-2.5 rounded-full bg-white/90 backdrop-blur-xl border border-[#112422]/10 shadow-[0_8px_28px_rgba(17,36,34,0.06)] flex items-center justify-between gap-4">
        
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-xl font-serif tracking-tight text-[#140d17]"
        >
          <img
            src={logo} 
            alt="MockX Logo"
            className="w-10 h-9 object-contain"
          />
          <span>
            Mock<span className="text-teal-500">X</span>
          </span>
        </Link>
      





        {/* Center Navigation */}
        <div className="hidden md:flex items-center gap-2">
          <Link to="/" className={linkClass("/")}>
            Home
          </Link>
          <Link to="/setup" className={linkClass("/setup")}>
            Practice
          </Link>
          <Link to="/report" className={linkClass("/report")}>
            Reports
          </Link>
          {user && (
            <Link to="/profile" className={linkClass("/profile")}>
              Profile
            </Link>
          )}
        </div>

        {/* Right Controls */}
        {user ? (
          <div className="flex items-center gap-2">
            {/* Credits Badge */}
            <span
              title="Available interview credits"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-teal-50 to-lime-100 border border-teal-600/20 text-teal-900"
            >
              <Coins className="w-3.5 h-3.5 text-teal-700" />
              <span>{user.credits} Credits</span>
            </span>

            {/* Profile Button */}
            <Link
              to="/profile"
              title="Open Profile Dashboard"
              className={`inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border transition ${
                pathname === "/profile"
                  ? "bg-[#112422] text-[#fafaf6] border-[#112422]"
                  : "bg-[#fafaf6] hover:bg-[#112422]/6 text-[#112422] border-[#112422]/12"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center ${
                  pathname === "/profile"
                    ? "bg-teal-400 text-[#112422]"
                    : "bg-[#112422] text-teal-300"
                }`}
              >
                {getInitials(user.name)}
              </span>
              <span className="hidden sm:inline text-xs font-semibold max-w-[100px] truncate">
                {user.name.split(" ")[0]}
              </span>
            </Link>

            {/* Sign Out Button */}
            <button
              type="button"
              onClick={handleSignOut}
              title="Sign Out"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        ) : (
          <Link
            to="/auth"
            className="px-5 py-2 rounded-full text-sm font-semibold text-[#fafaf6] bg-[#112422] hover:bg-teal-900 transition"
          >
            Sign In
          </Link>
        )}
      </nav>
    </header>
  );
}