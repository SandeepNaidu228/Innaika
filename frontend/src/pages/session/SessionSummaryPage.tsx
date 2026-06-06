import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, TrendingUp, Clock, Zap, Target, Download } from "lucide-react";
import { sessionService } from "@/services/session.service";
import { getFocusColor, getFocusBgClass, formatDuration, formatDateTime } from "@/utils";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function SessionSummaryPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: session } = useQuery({ queryKey: ["session", id], queryFn: () => sessionService.getPersonal(id!), enabled: !!id });
  const { data: records = [] } = useQuery({ queryKey: ["focus-timeline", id], queryFn: () => sessionService.getFocusTimeline(id!), enabled: !!id });

  const chartData = records.map((r, i) => ({ t: i * 5, score: r.focus_score }));

  if (!session) return <div className="text-center py-20 text-slate-400">Loading session...</div>;

  const stats = [
    { label: "Average Focus", value: `${Math.round(session.average_focus ?? 0)}%`, icon: TrendingUp, color: getFocusColor(session.average_focus ?? 0) },
    { label: "Duration", value: formatDuration(session.duration_seconds ?? 0), icon: Clock, color: "#10B981" },
    { label: "Best Score", value: `${session.max_focus ?? 0}%`, icon: Target, color: "#10B981" },
    { label: "Lowest Score", value: `${session.min_focus ?? 0}%`, icon: Zap, color: getFocusColor(session.min_focus ?? 100) },
  ];

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/history")} className="btn-ghost p-1.5"><ArrowLeft className="w-4 h-4" /></button>
          <div>
            <h1 className="text-headline-sm text-slate-900">Session Summary</h1>
            <p className="text-slate-400 text-sm">{formatDateTime(session.started_at)}</p>
          </div>
        </div>
        <span className={`badge ${getFocusBgClass(session.average_focus ?? 0)} text-sm px-4 py-1`}>
          {Math.round(session.average_focus ?? 0)}% avg focus
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="stat-card items-center text-center">
            <div className="p-2 bg-slate-50 rounded-lg mb-2">
              <s.icon className="w-5 h-5" style={{ color: s.color }} />
            </div>
            <div className="text-xl font-bold text-slate-900">{s.value}</div>
            <div className="text-xs text-slate-500">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="card p-5">
          <h2 className="font-semibold text-slate-900 mb-4">Focus Timeline</h2>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="focusGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="t" tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}s`} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => [`${v}%`, "Focus"]} />
              <Area type="monotone" dataKey="score" stroke="#10B981" strokeWidth={2} fill="url(#focusGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Recommendations */}
      <div className="card p-5">
        <h2 className="font-semibold text-slate-900 mb-3">Recommendations</h2>
        <ul className="space-y-2 text-sm text-slate-600">
          {(session.average_focus ?? 0) < 50 && <li className="flex gap-2"><span>🔴</span> Your focus was below average. Try working in shorter bursts with breaks.</li>}
          {(session.average_focus ?? 0) >= 50 && (session.average_focus ?? 0) < 75 && <li className="flex gap-2"><span>🟡</span> Good effort! Minimize distractions for better results.</li>}
          {(session.average_focus ?? 0) >= 75 && <li className="flex gap-2"><span>🟢</span> Excellent focus! Keep up the great work.</li>}
          {(session.min_focus ?? 100) < 30 && <li className="flex gap-2"><span>💡</span> You had some low-focus periods. Ensure your face is well-lit and visible.</li>}
          <li className="flex gap-2"><span>📊</span> Compare your progress in <Link to="/analytics" className="text-primary hover:underline">Analytics</Link>.</li>
        </ul>
      </div>

      <div className="flex gap-3">
        <Link to="/session" className="btn-primary">Start New Session</Link>
        <Link to="/history" className="btn-secondary">View All Sessions</Link>
      </div>
    </div>
  );
}
