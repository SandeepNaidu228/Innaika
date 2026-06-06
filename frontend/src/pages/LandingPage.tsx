import { Link } from "react-router-dom";
import { Eye, Shield, Users, BarChart2, ArrowRight, Check, Zap, Lock } from "lucide-react";

const features = [
  { icon: Shield, title: "100% Private", desc: "Your webcam video never leaves your device. All processing happens locally in your browser." },
  { icon: Zap, title: "Real-Time Focus Score", desc: "Get a live 0–100 focus score every second, powered by MediaPipe AI running on your device." },
  { icon: Users, title: "Room Analytics", desc: "Hosts can monitor team engagement without seeing any participant video — only aggregated metrics." },
  { icon: BarChart2, title: "Deep Analytics", desc: "Track daily, weekly, and monthly focus trends. Identify your peak productivity hours." },
];

const howItWorks = [
  { step: "01", title: "Create a Room", desc: "Set up a room and invite participants by email in seconds." },
  { step: "02", title: "Invite Participants", desc: "Participants receive a secure invitation link and join your room." },
  { step: "03", title: "Analyze Focus", desc: "View real-time engagement analytics — no video, only metrics." },
];

const useCases = ["Students", "Remote Teams", "Educators", "Organizations", "Professionals", "Trainers"];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-slate-200">
        <div className="max-w-container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Eye className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-900 text-lg">FocusSense</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-ghost">Sign in</Link>
            <Link to="/register" className="btn-primary">Get Started Free</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-container mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-primary-50 text-primary text-xs font-semibold px-4 py-2 rounded-full mb-6 border border-primary-100">
          <Lock className="w-3.5 h-3.5" /> Privacy-First Focus Monitoring
        </div>
        <h1 className="text-headline-xl text-slate-900 max-w-3xl mx-auto text-balance">
          Know when your mind drifts.{" "}
          <span className="text-primary">Stay in flow.</span>
        </h1>
        <p className="text-slate-500 text-xl mt-6 max-w-2xl mx-auto leading-relaxed">
          FocusSense measures attention during online sessions using AI that runs entirely in your browser.
          No video is ever recorded, stored, or shared.
        </p>
        <div className="flex items-center justify-center gap-4 mt-10">
          <Link to="/register" className="btn-primary text-base px-8 py-3">
            Start for free <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/login" className="btn-secondary text-base px-8 py-3">Sign in</Link>
        </div>

        {/* Trust badges */}
        <div className="flex items-center justify-center gap-8 mt-12 text-sm text-slate-400">
          {["No video stored", "No credit card", "GDPR friendly"].map((t) => (
            <div key={t} className="flex items-center gap-2">
              <Check className="w-4 h-4 text-primary" />
              {t}
            </div>
          ))}
        </div>
      </section>

      {/* Focus Score Visual */}
      <section className="max-w-container mx-auto px-6 py-8">
        <div className="bg-slate-900 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-around gap-8">
          {[
            { score: 85, label: "Highly Focused", color: "#10B981" },
            { score: 62, label: "Focused", color: "#22C55E" },
            { score: 45, label: "Partially Focused", color: "#F59E0B" },
            { score: 18, label: "Distracted", color: "#EF4444" },
          ].map(({ score, label, color }) => {
            const r = 32; const circ = 2 * Math.PI * r; const offset = circ - (score / 100) * circ;
            return (
              <div key={label} className="flex flex-col items-center gap-2">
                <div className="relative w-20 h-20">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
                    <circle cx="40" cy="40" r={r} fill="none" stroke="#1E293B" strokeWidth="8" />
                    <circle cx="40" cy="40" r={r} fill="none" stroke={color} strokeWidth="8"
                      strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-lg font-bold" style={{ color }}>{score}</span>
                  </div>
                </div>
                <span className="text-slate-400 text-xs">{label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-container mx-auto px-6 py-16">
        <h2 className="text-headline-lg text-slate-900 text-center mb-12">Everything you need to stay focused</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <div key={f.title} className="card-interactive p-6">
              <div className="p-2.5 bg-primary-50 rounded-lg w-fit mb-4">
                <f.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">{f.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it Works */}
      <section className="bg-slate-50 py-16">
        <div className="max-w-container mx-auto px-6">
          <h2 className="text-headline-lg text-slate-900 text-center mb-12">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {howItWorks.map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-12 h-12 bg-primary rounded-btn flex items-center justify-center text-white font-bold text-lg mx-auto mb-4">
                  {s.step}
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{s.title}</h3>
                <p className="text-slate-500 text-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="max-w-container mx-auto px-6 py-16 text-center">
        <h2 className="text-headline-lg text-slate-900 mb-4">Built for everyone</h2>
        <p className="text-slate-500 mb-8">FocusSense works for any online session where attention matters.</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {useCases.map((u) => (
            <span key={u} className="px-4 py-2 bg-white border border-slate-200 rounded-full text-slate-700 font-medium text-sm shadow-card">
              {u}
            </span>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-slate-900 py-20 text-center">
        <h2 className="text-headline-lg text-white mb-4">Ready to take control of your focus?</h2>
        <p className="text-slate-400 mb-8">Join thousands of users improving their productivity with FocusSense.</p>
        <Link to="/register" className="btn-primary text-base px-8 py-3">
          Get Started Free <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-8 text-center text-slate-500 text-sm">
        <p>© 2026 FocusSense. Privacy-first focus monitoring. All rights reserved.</p>
      </footer>
    </div>
  );
}
