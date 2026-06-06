import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { analyticsService } from "@/services/session.service";
import { getFocusColor } from "@/utils";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { TrendingUp, Clock, Zap, Flame } from "lucide-react";

const periods = ["daily", "weekly", "monthly"] as const;

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<typeof periods[number]>("weekly");

  const { data: analytics } = useQuery({
    queryKey: ["analytics", period],
    queryFn: () => analyticsService.getPersonal(period),
  });

  // Mock trend data for charts
  const trendData = Array.from({ length: 7 }, (_, i) => ({
    day: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i],
    focus: Math.floor(Math.random() * 40 + 50),
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-headline-sm text-slate-900">Analytics</h1>
          <p className="text-slate-500 text-sm mt-0.5">Track your focus trends over time</p>
        </div>
        <div className="flex gap-2">
          {periods.map((p) => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition-all capitalize ${period === p ? "bg-primary text-white border-primary" : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"}`}>
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Average Focus", value: `${analytics?.average_focus ?? 0}%`, icon: TrendingUp },
          { label: "Total Sessions", value: analytics?.session_count ?? 0, icon: Zap },
          { label: "Focus Hours", value: `${analytics?.focus_hours ?? 0}h`, icon: Clock },
          { label: "Best Streak", value: "—", icon: Flame },
        ].map((s) => (
          <div key={s.label} className="stat-card">
            <s.icon className="w-5 h-5 text-primary mb-2" />
            <div className="text-2xl font-bold text-slate-900">{s.value}</div>
            <div className="text-sm text-slate-500">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Focus Trend */}
      <div className="card p-5">
        <h2 className="font-semibold text-slate-900 mb-4">Focus Trend</h2>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={trendData}>
            <defs>
              <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
            <XAxis dataKey="day" tick={{ fontSize: 12 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v: number) => [`${v}%`, "Focus"]} />
            <Area type="monotone" dataKey="focus" stroke="#10B981" strokeWidth={2.5} fill="url(#grad)" dot={{ fill: "#10B981", strokeWidth: 0, r: 3 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Daily Average Bar Chart */}
      <div className="card p-5">
        <h2 className="font-semibold text-slate-900 mb-4">Daily Average</h2>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={trendData} barSize={24}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
            <XAxis dataKey="day" tick={{ fontSize: 12 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v: number) => [`${v}%`, "Avg Focus"]} />
            <Bar dataKey="focus" fill="#10B981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
