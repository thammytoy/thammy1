import React from "react";
import { User, LogOut, Wallet, ShieldAlert } from "lucide-react";
import { auth } from "../firebase";

interface NavbarProps {
  user: any;
  isDemo: boolean;
  onLogout: () => void;
}

export default function Navbar({ user, isDemo, onLogout }: NavbarProps) {
  const handleSignOut = async () => {
    if (isDemo) {
      onLogout();
    } else {
      try {
        await auth.signOut();
      } catch (err) {
        console.error("Error signing out:", err);
      }
    }
  };

  const displayName = isDemo 
    ? "ผู้ใช้งานทดลอง (Demo Account)" 
    : user?.displayName || user?.email || "ผู้ใช้งานนิรนาม";
  
  const email = isDemo ? "demo@thammy1.local" : user?.email || "";
  const photoURL = isDemo ? null : user?.photoURL;

  return (
    <header id="app_navbar" className="bg-white border-b border-slate-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div id="nav_brand" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center shadow-inner">
            <Wallet size={20} className="stroke-[2]" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 leading-tight">Thammy1 Ledger</h1>
            <p className="text-[10px] text-slate-400 font-mono tracking-wider">INCOME & EXPENSE TRACKER</p>
          </div>
        </div>

        {/* User profile & controls */}
        <div id="nav_user_controls" className="flex items-center gap-4">
          {/* Badge for Demo Mode */}
          {isDemo && (
            <div id="demo_badge" className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-700 text-xs font-medium rounded-full border border-amber-100">
              <ShieldAlert size={12} />
              <span>โหมดสาธิต</span>
            </div>
          )}

          {/* Profile card */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden md:block">
              <div id="user_display_name" className="text-xs font-semibold text-slate-800 line-clamp-1">{displayName}</div>
              <div id="user_email" className="text-[10px] text-slate-400 line-clamp-1 font-mono">{email}</div>
            </div>

            {photoURL ? (
              <img
                id="user_avatar_img"
                src={photoURL}
                alt="Profile"
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full border border-slate-200"
              />
            ) : (
              <div id="user_avatar_placeholder" className="w-9 h-9 rounded-full bg-slate-100 text-slate-500 border border-slate-200 flex items-center justify-center">
                <User size={18} />
              </div>
            )}
          </div>

          <span className="h-6 w-[1px] bg-slate-100"></span>

          {/* Sign Out Button */}
          <button
            id="signout_btn"
            onClick={handleSignOut}
            title="ออกจากระบบ"
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition duration-150 flex items-center justify-center border border-transparent hover:border-slate-100"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
