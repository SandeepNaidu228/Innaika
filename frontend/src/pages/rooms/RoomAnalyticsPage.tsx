import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Users, TrendingUp, BarChart2 } from "lucide-react";
import { analyticsService } from "@/services/session.service";
import { roomService } from "@/services/room.service";
import { getFocusColor } from "@/utils";

function RingProgress({ score }: { score: number }) {
  const r = 40;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  return (
    <div className="relative w-24 h-24">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#F1F5F9" strokeWidth="10" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={getFocusColor(score)} strokeWidth="10"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.8s ease" }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-lg font-bold text-slate-900">{Math.round(score)}%</span>
      </div>
    </div>
  );
}

export default function RoomAnalyticsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: room } = useQuery({ queryKey: ["room", id], queryFn: () => roomService.get(id!), enabled: !!id });
  const { data: analytics } = useQuery({ queryKey: ["room-analytics", id], queryFn: () => analyticsService.getRoom(id!), enabled: !!id });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="btn-ghost p-1.5"><ArrowLeft className="w-4 h-4" /></button>
        <div>
          <h1 className="text-headline-sm text-slate-900">Room Analytics</h1>
          <p className="text-slate-500 text-sm mt-0.5">{room?.name}</p>
        </div>
      </div>

      {analytics && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Average Focus", value: `${analytics.average_focus}%`, icon: TrendingUp },
              { label: "Total Participants", value: analytics.participants, icon: Users },
              { label: "Active Participants", value: analytics.active_participants, icon: Users },
              { label: "Attendance Rate", value: `${analytics.attendance_rate}%`, icon: BarChart2 },
            ].map((s) => (
              <div key={s.label} className="stat-card">
                <s.icon className="w-5 h-5 text-primary mb-2" />
                <div className="text-2xl font-bold text-slate-900">{s.value}</div>
                <div className="text-sm text-slate-500">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="card p-6 flex flex-col items-center gap-4">
            <h2 className="font-semibold text-slate-900 self-start">Room Focus Score</h2>
            <RingProgress score={analytics.average_focus} />
            <p className="text-sm text-slate-500">
              {analytics.distracted_count} participant{analytics.distracted_count !== 1 ? "s" : ""} currently distracted
            </p>
            <div className="w-full bg-slate-100 rounded-full h-2 mt-2">
              <div
                className="h-2 rounded-full transition-all duration-700"
                style={{ width: `${analytics.average_focus}%`, backgroundColor: getFocusColor(analytics.average_focus) }}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
