import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Send, RefreshCw, X, Mail } from "lucide-react";
import { roomService, invitationService } from "@/services/room.service";
import { useState } from "react";
import { formatDate, getStatusBadgeClass } from "@/utils";

export default function InvitationsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [emails, setEmails] = useState("");
  const [error, setError] = useState("");

  const { data: invitations = [], isLoading } = useQuery({
    queryKey: ["invitations", id],
    queryFn: () => roomService.listInvitations(id!),
    enabled: !!id,
  });

  const inviteMutation = useMutation({
    mutationFn: (emailList: string[]) => roomService.invite(id!, emailList),
    onSuccess: () => { setEmails(""); qc.invalidateQueries({ queryKey: ["invitations", id] }); },
    onError: (e: any) => setError(e?.response?.data?.detail ?? "Failed to send"),
  });

  const resendMutation = useMutation({
    mutationFn: invitationService.resend,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["invitations", id] }),
  });

  const cancelMutation = useMutation({
    mutationFn: invitationService.cancel,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["invitations", id] }),
  });

  const handleSend = () => {
    setError("");
    const emailList = emails.split(/[\n,;]/).map((e) => e.trim()).filter(Boolean);
    if (!emailList.length) return;
    inviteMutation.mutate(emailList);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="btn-ghost p-1.5"><ArrowLeft className="w-4 h-4" /></button>
        <div>
          <h1 className="text-headline-sm text-slate-900">Invitation Management</h1>
          <p className="text-slate-500 text-sm mt-0.5">Send and track room invitations</p>
        </div>
      </div>

      {/* Send Invites */}
      <div className="card p-5">
        <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Mail className="w-4 h-4 text-primary" /> Send Invitations
        </h2>
        <div className="flex gap-3">
          <textarea
            value={emails}
            onChange={(e) => setEmails(e.target.value)}
            className="input flex-1 resize-none text-sm"
            rows={3}
            placeholder={"user1@example.com, user2@example.com\nor one per line"}
          />
          <button onClick={handleSend} disabled={inviteMutation.isPending || !emails.trim()} className="btn-primary self-end">
            <Send className="w-4 h-4" />
            {inviteMutation.isPending ? "Sending..." : "Send"}
          </button>
        </div>
        {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-900">Invitations ({invitations.length})</h2>
        </div>
        {isLoading ? (
          <div className="p-8 text-center text-slate-400 text-sm">Loading...</div>
        ) : invitations.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-sm">No invitations sent yet</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                {["Email", "Status", "Sent", "Expires", "Actions"].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invitations.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3 font-medium text-slate-900">{inv.email}</td>
                  <td className="px-5 py-3">
                    <span className={`badge ${getStatusBadgeClass(inv.status)}`}>{inv.status}</span>
                  </td>
                  <td className="px-5 py-3 text-slate-500">{formatDate(inv.sent_at)}</td>
                  <td className="px-5 py-3 text-slate-500">{formatDate(inv.expires_at)}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1">
                      {inv.status === "PENDING" && (
                        <>
                          <button onClick={() => resendMutation.mutate(inv.id)} className="btn-ghost p-1.5" title="Resend">
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => { if (confirm("Cancel invitation?")) cancelMutation.mutate(inv.id); }} className="btn-ghost p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50" title="Cancel">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
