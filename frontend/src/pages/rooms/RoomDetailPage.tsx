import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Users, Mail, Play, Edit, Trash2, BarChart2, UserMinus } from "lucide-react";
import { roomService } from "@/services/room.service";
import { sessionService } from "@/services/session.service";
import { useAuthStore } from "@/store/auth.store";
import { formatDate, getStatusBadgeClass } from "@/utils";
import { useState } from "react";

export default function RoomDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const qc = useQueryClient();
  const [inviteEmails, setInviteEmails] = useState("");
  const [inviteError, setInviteError] = useState("");

  const { data: room, isLoading } = useQuery({
    queryKey: ["room", id],
    queryFn: () => roomService.get(id!),
    enabled: !!id,
  });
  const { data: participants = [] } = useQuery({
    queryKey: ["participants", id],
    queryFn: () => roomService.listParticipants(id!),
    enabled: !!id,
  });

  const inviteMutation = useMutation({
    mutationFn: (emails: string[]) => roomService.invite(id!, emails),
    onSuccess: () => { setInviteEmails(""); qc.invalidateQueries({ queryKey: ["invitations", id] }); },
    onError: (e: any) => setInviteError(e?.response?.data?.detail ?? "Failed to send invitations"),
  });

  const startSessionMutation = useMutation({
    mutationFn: () => sessionService.startRoom(id!),
    onSuccess: (data) => navigate(`/rooms/${id}/session?sid=${data.sessionId}`),
  });

  const removeMutation = useMutation({
    mutationFn: (userId: string) => roomService.removeParticipant(id!, userId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["participants", id] }),
  });

  const isHost = room?.host_id === user?.id;

  if (isLoading) return <div className="animate-pulse space-y-4"><div className="h-8 bg-slate-200 rounded w-1/3"></div></div>;
  if (!room) return <div className="card p-8 text-center text-slate-500">Room not found</div>;

  const handleInvite = () => {
    setInviteError("");
    const emails = inviteEmails.split(/[\n,;]/).map((e) => e.trim()).filter(Boolean);
    if (!emails.length) return;
    inviteMutation.mutate(emails);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <button onClick={() => navigate(-1)} className="btn-ghost p-1.5 mt-0.5">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-headline-sm text-slate-900">{room.name}</h1>
              <span className={`badge ${getStatusBadgeClass(room.status)}`}>
                {room.status.charAt(0) + room.status.slice(1).toLowerCase()}
              </span>
            </div>
            {room.description && <p className="text-slate-500 text-sm mt-1">{room.description}</p>}
            <p className="text-slate-400 text-xs mt-1">Created {formatDate(room.created_at)}</p>
          </div>
        </div>

        {isHost && (
          <div className="flex gap-2">
            <Link to={`/rooms/${id}/analytics`} className="btn-secondary py-2 px-3 text-xs">
              <BarChart2 className="w-3.5 h-3.5" /> Analytics
            </Link>
            <button
              onClick={() => startSessionMutation.mutate()}
              className="btn-primary py-2 px-3 text-xs"
              disabled={startSessionMutation.isPending}
            >
              <Play className="w-3.5 h-3.5" /> Start Session
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Participants */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" /> Participants ({participants.length})
            </h2>
            {isHost && (
              <Link to={`/rooms/${id}/invitations`} className="btn-ghost text-xs py-1 px-2">
                <Mail className="w-3.5 h-3.5" /> Manage Invitations
              </Link>
            )}
          </div>
          <div className="divide-y divide-slate-100">
            {participants.length === 0 ? (
              <div className="py-10 text-center text-slate-400 text-sm">
                No participants yet. Invite people to get started.
              </div>
            ) : (
              participants.map((p) => (
                <div key={p.id} className="px-6 py-3 flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary-50 rounded-full flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">User {p.user_id.slice(0, 8)}...</p>
                    <span className={`badge text-xs ${getStatusBadgeClass(p.status)}`}>{p.status}</span>
                  </div>
                  {isHost && (
                    <button
                      onClick={() => { if (confirm("Remove this participant?")) removeMutation.mutate(p.user_id); }}
                      className="btn-ghost p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50"
                    >
                      <UserMinus className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Invite Panel */}
        {isHost && (
          <div className="card p-5 h-fit">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Mail className="w-4 h-4 text-primary" /> Invite Participants
            </h3>
            <div className="space-y-3">
              <div>
                <label className="label text-xs">Email addresses (one per line or comma separated)</label>
                <textarea
                  value={inviteEmails}
                  onChange={(e) => setInviteEmails(e.target.value)}
                  className="input resize-none text-sm"
                  rows={4}
                  placeholder={"user1@example.com\nuser2@example.com"}
                />
              </div>
              {inviteError && <p className="text-red-500 text-xs">{inviteError}</p>}
              <button
                onClick={handleInvite}
                disabled={inviteMutation.isPending || !inviteEmails.trim()}
                className="btn-primary w-full text-sm"
              >
                {inviteMutation.isPending ? "Sending..." : "Send Invitations"}
              </button>
              <p className="text-xs text-slate-400 text-center">
                Invitations expire after 7 days
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
