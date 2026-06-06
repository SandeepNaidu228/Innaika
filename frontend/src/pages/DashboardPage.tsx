import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Video, Users, BarChart2, Clock, TrendingUp, ArrowRight, Zap } from "lucide-react";
import { analyticsService } from "@/services/session.service";
import { sessionService } from "@/services/session.service";
import { useAuthStore } from "@/store/auth.store";
import { formatDuration, formatRelativeTime, getFocusColor, getFocusBgClass } from "@/utils";

function StatCard({ label, value, icon: Icon, sub, color = "primary" }: {
  label: string; value: string | number; icon: any; sub?: string; color?: string;
}) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2 rounded-lg bg-primary-50`}>
          <Icon className="w-5 h-5 text-primary" />
        </div>
      </div>
      <div className="text-2xl font-bold text-slate-900">{value}</div>
      <div className="text-sm text-slate-500 mt-0.5">{label}</div>
      {sub && <div className="text-xs text-slate-400 mt-1">{sub}</div>}
    </div>
  );
}

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const { data: analytics } = useQuery({
    queryKey: ["analytics", "personal", "weekly"],
    queryFn: () => analyticsService.getPersonal("weekly"),
  });
  const { data: sessions } = useQuery({
    queryKey: ["personal-sessions"],
    queryFn: () => sessionService.listPersonal(),
  });

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-headline-sm text-slate-900">{greeting()}, {user?.name?.split(" ")[0]} 👋</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
        <Link to="/session" className="btn-primary">
          <Video className="w-4 h-4" />
          Start Session
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Avg Focus (7d)" value={`${analytics?.average_focus ?? 0}%`} icon={TrendingUp} sub="This week" />
        <StatCard label="Focus Hours" value={`${analytics?.focus_hours ?? 0}h`} icon={Clock} sub="This week" />
        <StatCard label="Sessions" value={analytics?.session_count ?? 0} icon={Zap} sub="This week" />
        <StatCard label="Rooms Joined" value="—" icon={Users} sub="Active rooms" />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { to: "/session", icon: Video, label: "Start Focus Session", desc: "Begin monitoring your focus", color: "bg-primary-50 border-primary-100" },
          { to: "/rooms/create", icon: Users, label: "Create a Room", desc: "Invite participants to monitor", color: "bg-slate-50 border-slate-100" },
          { to: "/analytics", icon: BarChart2, label: "View Analytics", desc: "See your focus trends", color: "bg-slate-50 border-slate-100" },
        ].map((action) => (
          <Link
            key={action.to}
            to={action.to}
            className={`card-hover p-5 flex items-start gap-4 ${action.color}`}
          >
            <div className="p-2.5 bg-white rounded-lg shadow-sm border border-slate-200 shrink-0">
              <action.icon className="w-5 h-5 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-slate-900 text-sm">{action.label}</p>
              <p className="text-slate-500 text-xs mt-0.5">{action.desc}</p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 ml-auto shrink-0 mt-0.5" />
          </Link>
        ))}
      </div>

      {/* Recent Sessions */}
      <div className="card">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-900">Recent Sessions</h2>
          <Link to="/history" className="text-sm text-primary hover:text-primary-600 font-medium flex items-center gap-1">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="divide-y divide-slate-100">
          {!sessions || sessions.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Video className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm font-medium">No sessions yet</p>
              <p className="text-slate-400 text-xs mt-1">Start your first focus session to see it here</p>
              <Link to="/session" className="btn-primary mt-4 inline-flex">Start Session</Link>
            </div>
          ) : (
            sessions.slice(0, 5).map((s) => (
              <div key={s.id} className="px-6 py-3.5 flex items-center gap-4">
                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${getFocusColor(s.average_focus ?? 0)}20` }}>
                  <span className="text-xs font-bold" style={{ color: getFocusColor(s.average_focus ?? 0) }}>
                    {Math.round(s.average_focus ?? 0)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900">Focus Session</p>
                  <p className="text-xs text-slate-400">{formatRelativeTime(s.started_at)}</p>
                </div>
                <div className="text-right">
                  <span className={`badge ${getFocusBgClass(s.average_focus ?? 0)}`}>
                    {Math.round(s.average_focus ?? 0)}%
                  </span>
                  {s.duration_seconds && (
                    <p className="text-xs text-slate-400 mt-0.5">{formatDuration(s.duration_seconds)}</p>
                  )}
                </div>
                <Link to={`/session-summary/${s.id}`} className="btn-ghost p-1.5">
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
