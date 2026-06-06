import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { invitationService } from "@/services/room.service";
import { Loader2, CheckCircle, XCircle, Eye } from "lucide-react";
import { Link } from "react-router-dom";

export default function InviteAcceptPage() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) return;
    invitationService.accept(token)
      .then(() => { setStatus("success"); setMessage("You've successfully joined the room!"); })
      .catch((e) => { setStatus("error"); setMessage(e?.response?.data?.detail ?? "This invitation is invalid or has expired."); });
  }, [token]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="card p-10 max-w-sm w-full text-center">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Eye className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-slate-900 text-lg">FocusSense</span>
        </div>

        {status === "loading" && (
          <>
            <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-4" />
            <p className="text-slate-600">Accepting your invitation...</p>
          </>
        )}
        {status === "success" && (
          <>
            <CheckCircle className="w-12 h-12 text-primary mx-auto mb-4" />
            <h2 className="font-bold text-slate-900 text-xl mb-2">Welcome aboard!</h2>
            <p className="text-slate-500 text-sm mb-6">{message}</p>
            <Link to="/rooms" className="btn-primary w-full">Go to Rooms</Link>
          </>
        )}
        {status === "error" && (
          <>
            <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="font-bold text-slate-900 text-xl mb-2">Invitation Invalid</h2>
            <p className="text-slate-500 text-sm mb-6">{message}</p>
            <Link to="/dashboard" className="btn-secondary w-full">Back to Dashboard</Link>
          </>
        )}
      </div>
    </div>
  );
}
