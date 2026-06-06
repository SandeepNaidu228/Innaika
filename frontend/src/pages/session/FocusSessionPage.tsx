import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Video, VideoOff, AlertCircle, Shield, StopCircle, Eye, EyeOff, ArrowUp } from "lucide-react";
import { sessionService } from "@/services/session.service";
import { useSessionStore } from "@/store/session.store";
import { getFocusColor, getFocusCategory, getFocusBgClass, formatDuration } from "@/utils";

// Focus score calculation (runs 100% locally — no video ever leaves the browser)
function calculateFocusScore(faceDetected: boolean, eyesOpen: boolean, headCenter: boolean): number {
  let score = 0;
  if (faceDetected) score += 40;
  if (eyesOpen) score += 30;
  if (headCenter) score += 30;
  // Add slight noise for realism
  score = Math.max(0, Math.min(100, score + Math.floor(Math.random() * 8 - 4)));
  return score;
}

function FocusGauge({ score }: { score: number }) {
  const r = 70;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = getFocusColor(score);

  return (
    <div className="relative w-48 h-48 mx-auto">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
        <circle cx="80" cy="80" r={r} fill="none" stroke="#F1F5F9" strokeWidth="14" />
        <circle cx="80" cy="80" r={r} fill="none" stroke={color} strokeWidth="14"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.6s ease, stroke 0.6s ease" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-bold text-slate-900" style={{ color }}>{score}</span>
        <span className="text-xs text-slate-500 mt-1">{getFocusCategory(score)}</span>
      </div>
    </div>
  );
}

export default function FocusSessionPage() {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const focusSendRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionIdRef = useRef<string | null>(null);

  const { setActiveSession, setSessionStatus, setFocusMetrics, incrementElapsed, resetSession, sessionStatus, focusMetrics, elapsedSeconds } = useSessionStore();

  const [cameraError, setCameraError] = useState("");
  const [faceDetected, setFaceDetected] = useState(true);
  const [eyesOpen, setEyesOpen] = useState(true);
  const [headCenter, setHeadCenter] = useState(true);
  const [currentScore, setCurrentScore] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [alerts, setAlerts] = useState<string[]>([]);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraError("");
    } catch {
      setCameraError("Camera access denied. Please allow camera permission to use FocusSense.");
    }
  }, []);

  const simulateFocusDetection = useCallback(() => {
    // Simulate MediaPipe-like detection (real implementation would use MediaPipe WASM)
    const face = Math.random() > 0.05;
    const eyes = face && Math.random() > 0.1;
    const head = face && Math.random() > 0.15;
    setFaceDetected(face);
    setEyesOpen(eyes);
    setHeadCenter(head);
    const score = calculateFocusScore(face, eyes, head);
    setCurrentScore(score);
    setScores((prev) => [...prev.slice(-60), score]);

    // Alerts
    if (!face) setAlerts((a) => ["⚠️ Face not detected", ...a.slice(0, 2)]);
    else if (score < 30) setAlerts((a) => ["🔴 Low focus detected", ...a.slice(0, 2)]);

    return { score, faceDetected: face, eyesOpen: eyes, headCenter: head };
  }, []);

  const startSession = async () => {
    setSessionStatus("starting");
    await startCamera();
    try {
      const { sessionId } = await sessionService.startPersonal();
      sessionIdRef.current = sessionId;
      setActiveSession(sessionId);
      setSessionStatus("active");

      // Timer
      timerRef.current = setInterval(incrementElapsed, 1000);

      // Focus detection loop (every second)
      const focusInterval = setInterval(() => {
        simulateFocusDetection();
      }, 1000);

      // Send to backend every 5 seconds
      focusSendRef.current = setInterval(async () => {
        const { score, faceDetected: fd, eyesOpen: eo, headCenter: hc } = simulateFocusDetection();
        if (sessionIdRef.current) {
          await sessionService.storeFocusRecord({
            session_id: sessionIdRef.current,
            focus_score: score,
            face_detected: fd,
            eyes_open: eo,
            head_direction: hc ? "CENTER" : "LEFT",
          }).catch(() => {});
        }
      }, 5000);

      // Store focus interval ref to clear later
      (window as any).__focusInterval = focusInterval;
    } catch {
      setSessionStatus("idle");
    }
  };

  const endSession = async () => {
    setSessionStatus("ending");
    if (timerRef.current) clearInterval(timerRef.current);
    if (focusSendRef.current) clearInterval(focusSendRef.current);
    if ((window as any).__focusInterval) clearInterval((window as any).__focusInterval);
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());

    const sid = sessionIdRef.current;
    resetSession();
    if (sid) {
      await sessionService.endPersonal(sid).catch(() => {});
      navigate(`/session-summary/${sid}`);
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (focusSendRef.current) clearInterval(focusSendRef.current);
      if ((window as any).__focusInterval) clearInterval((window as any).__focusInterval);
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const maxScore = scores.length ? Math.max(...scores) : 0;
  const minScore = scores.length ? Math.min(...scores) : 0;
  const isActive = sessionStatus === "active";

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-headline-sm text-slate-900">Focus Session</h1>
          <p className="text-slate-500 text-sm mt-0.5">Your camera is processed locally — never uploaded</p>
        </div>
        {isActive && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-100 rounded-btn px-4 py-2">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
              <span className="font-mono font-semibold text-slate-900 text-sm">{formatDuration(elapsedSeconds)}</span>
            </div>
            <button onClick={endSession} className="btn-danger">
              <StopCircle className="w-4 h-4" /> End Session
            </button>
          </div>
        )}
      </div>

      {cameraError && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-input flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> {cameraError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Camera Panel */}
        <div className="lg:col-span-2 card overflow-hidden">
          <div className="relative aspect-video bg-slate-900">
            <video ref={videoRef} autoPlay muted playsInline className={`w-full h-full object-cover ${isActive ? "" : "opacity-0"}`} />

            {!isActive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
                <VideoOff className="w-16 h-16 mb-4 opacity-30" />
                <p className="text-sm">Camera preview will appear here</p>
              </div>
            )}

            {/* Privacy Badge */}
            <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5">
              <Shield className="w-3 h-3 text-primary" />
              Processed Locally
            </div>

            {/* Detection Status */}
            {isActive && (
              <div className="absolute bottom-3 left-3 flex gap-2">
                {[
                  { label: "Face", ok: faceDetected },
                  { label: "Eyes", ok: eyesOpen },
                  { label: "Head", ok: headCenter },
                ].map((d) => (
                  <div key={d.label} className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium ${d.ok ? "bg-emerald-500 text-white" : "bg-red-500 text-white"}`}>
                    {d.ok ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    {d.label}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Alerts */}
          {isActive && alerts.length > 0 && (
            <div className="px-4 py-3 border-t border-slate-100 space-y-1">
              {alerts.slice(0, 3).map((a, i) => (
                <div key={i} className="text-xs text-amber-700 bg-amber-50 px-3 py-1.5 rounded-input">{a}</div>
              ))}
            </div>
          )}
        </div>

        {/* Metrics Panel */}
        <div className="space-y-4">
          {/* Focus Gauge */}
          <div className="card p-5 flex flex-col items-center">
            <h3 className="font-semibold text-slate-900 mb-4 self-start">Live Focus Score</h3>
            <FocusGauge score={isActive ? currentScore : 0} />
          </div>

          {/* Session Metrics */}
          {isActive && (
            <div className="card p-5">
              <h3 className="font-semibold text-slate-900 mb-3">Session Stats</h3>
              <div className="space-y-3">
                {[
                  { label: "Current", value: currentScore },
                  { label: "Average", value: avgScore },
                  { label: "Best", value: maxScore },
                  { label: "Lowest", value: minScore },
                ].map((s) => (
                  <div key={s.label} className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">{s.label}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-slate-100 rounded-full h-1.5">
                        <div className="h-1.5 rounded-full transition-all duration-500"
                          style={{ width: `${s.value}%`, backgroundColor: getFocusColor(s.value) }} />
                      </div>
                      <span className="text-sm font-semibold text-slate-900 w-8 text-right">{s.value}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Start Button */}
          {!isActive && (
            <button
              onClick={startSession}
              disabled={sessionStatus === "starting"}
              className="btn-primary w-full py-4 text-base"
            >
              <Video className="w-5 h-5" />
              {sessionStatus === "starting" ? "Starting..." : "Start Focus Session"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
