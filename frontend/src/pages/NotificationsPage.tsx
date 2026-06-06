import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { notificationService } from "@/services/session.service";
import { useNotificationStore } from "@/store/notification.store";
import { formatRelativeTime } from "@/utils";
import { Bell, Check, CheckCheck, Trash2 } from "lucide-react";

const typeIcon: Record<string, string> = {
  LOW_FOCUS: "🔴", FACE_MISSING: "👤", ROOM_INVITATION: "✉️",
  SESSION_STARTED: "▶️", SESSION_ENDED: "⏹️", ROOM_STARTED: "🏠", ROOM_ENDED: "🏁",
};

export default function NotificationsPage() {
  const qc = useQueryClient();
  const { setNotifications, markRead, markAllRead, removeNotification } = useNotificationStore();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const data = await notificationService.list();
      setNotifications(data);
      return data;
    },
  });

  const markReadMutation = useMutation({
    mutationFn: notificationService.markRead,
    onSuccess: (_, id) => { markRead(id); qc.invalidateQueries({ queryKey: ["notifications"] }); },
  });

  const markAllMutation = useMutation({
    mutationFn: notificationService.markAllRead,
    onSuccess: () => { markAllRead(); qc.invalidateQueries({ queryKey: ["notifications"] }); },
  });

  const deleteMutation = useMutation({
    mutationFn: notificationService.delete,
    onSuccess: (_, id) => { removeNotification(id); qc.invalidateQueries({ queryKey: ["notifications"] }); },
  });

  const unread = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-headline-sm text-slate-900">Notifications</h1>
          <p className="text-slate-500 text-sm mt-0.5">{unread} unread</p>
        </div>
        {unread > 0 && (
          <button onClick={() => markAllMutation.mutate()} className="btn-ghost text-sm">
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      <div className="card divide-y divide-slate-100 overflow-hidden">
        {isLoading ? (
          <div className="p-10 text-center text-slate-400">Loading...</div>
        ) : notifications.length === 0 ? (
          <div className="py-16 text-center">
            <Bell className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">No notifications</p>
            <p className="text-slate-400 text-sm mt-1">You're all caught up!</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div key={n.id} className={`px-5 py-4 flex gap-4 transition-colors ${!n.is_read ? "bg-primary-50" : ""}`}>
              <span className="text-xl shrink-0">{typeIcon[n.type] ?? "🔔"}</span>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold ${n.is_read ? "text-slate-700" : "text-slate-900"}`}>{n.title}</p>
                <p className="text-sm text-slate-500 mt-0.5">{n.message}</p>
                <p className="text-xs text-slate-400 mt-1">{formatRelativeTime(n.created_at)}</p>
              </div>
              <div className="flex gap-1 shrink-0">
                {!n.is_read && (
                  <button onClick={() => markReadMutation.mutate(n.id)} className="btn-ghost p-1.5 text-primary" title="Mark read">
                    <Check className="w-4 h-4" />
                  </button>
                )}
                <button onClick={() => { if (confirm("Delete notification?")) deleteMutation.mutate(n.id); }} className="btn-ghost p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50" title="Delete">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
