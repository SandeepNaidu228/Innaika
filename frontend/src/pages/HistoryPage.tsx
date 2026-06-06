import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { sessionService } from "@/services/session.service";
import { formatDuration, formatDateTime, getFocusColor, getFocusBgClass, getStatusBadgeClass } from "@/utils";
import { History, ArrowRight } from "lucide-react";

export default function HistoryPage() {
  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ["personal-sessions"],
    queryFn: () => sessionService.listPersonal(),
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-headline-sm text-slate-900">Session History</h1>
        <p className="text-slate-500 text-sm mt-0.5">All your past focus sessions</p>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              {["Date", "Duration", "Avg Focus", "Best", "Status", ""].map((h) => (
                <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr><td colSpan={6} className="px-5 py-10 text-center text-slate-400">Loading...</td></tr>
            ) : sessions.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-16 text-center">
                  <History className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 font-medium">No sessions yet</p>
                  <Link to="/session" className="btn-primary mt-4 inline-flex">Start Your First Session</Link>
                </td>
              </tr>
            ) : (
              sessions.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3 text-slate-700 font-medium">{formatDateTime(s.started_at)}</td>
                  <td className="px-5 py-3 text-slate-500">{s.duration_seconds ? formatDuration(s.duration_seconds) : "—"}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-slate-100 rounded-full h-1.5">
                        <div className="h-1.5 rounded-full" style={{ width: `${s.average_focus ?? 0}%`, backgroundColor: getFocusColor(s.average_focus ?? 0) }} />
                      </div>
                      <span className={`badge ${getFocusBgClass(s.average_focus ?? 0)}`}>{Math.round(s.average_focus ?? 0)}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-500">{s.max_focus ?? "—"}%</td>
                  <td className="px-5 py-3"><span className={`badge ${getStatusBadgeClass(s.status)}`}>{s.status}</span></td>
                  <td className="px-5 py-3">
                    <Link to={`/session-summary/${s.id}`} className="btn-ghost p-1.5">
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
