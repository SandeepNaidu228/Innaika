import { Link, useNavigate } from "react-router-dom";
import { Bell, Search, Plus } from "lucide-react";
import { useNotificationStore } from "@/store/notification.store";
import { cn } from "@/utils";

export default function Header() {
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const navigate = useNavigate();

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center px-6 gap-4 shrink-0">
      {/* Search */}
      <div className="flex-1 max-w-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search rooms, sessions..."
            className="w-full pl-9 pr-4 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-btn
                       focus:outline-none focus:border-primary focus:bg-white focus:shadow-input
                       placeholder:text-slate-400 transition-all duration-150"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        {/* Quick start session */}
        <button
          onClick={() => navigate("/session")}
          className="btn-primary py-1.5 px-3 text-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          Start Session
        </button>

        {/* Notifications */}
        <Link
          to="/notifications"
          className={cn(
            "relative p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all duration-150"
          )}
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-primary rounded-full flex items-center justify-center text-[9px] font-bold text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
