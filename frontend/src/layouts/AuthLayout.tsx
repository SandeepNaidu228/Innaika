import { Outlet, Link } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-background flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 flex-col justify-between p-12">
        <div>
          <div className="flex items-center gap-2 mb-16">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-white" stroke="currentColor" strokeWidth={2.5}>
                <circle cx="12" cy="12" r="3" />
                <path d="M12 3C7.03 3 3 7.03 3 12s4.03 9 9 9 9-4.03 9-9-4.03-9-9-9z" />
                <path d="M12 8a4 4 0 100 8 4 4 0 000-8z" opacity={0.3} />
              </svg>
            </div>
            <span className="text-white font-bold text-xl">FocusSense</span>
          </div>

          <div className="space-y-8">
            <h1 className="text-white text-headline-lg font-bold leading-tight">
              Know when your<br />
              <span className="text-primary">mind drifts.</span>
            </h1>
            <p className="text-slate-400 text-lg leading-relaxed">
              Privacy-first focus monitoring for individuals, educators, and teams.
              Your camera never leaves your device.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {[
            { icon: "🔒", text: "Video processed 100% locally" },
            { icon: "📊", text: "Real-time focus analytics" },
            { icon: "👥", text: "Room-based team monitoring" },
          ].map((item) => (
            <div key={item.text} className="flex items-center gap-3 text-slate-400">
              <span className="text-lg">{item.icon}</span>
              <span className="text-sm">{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col justify-center items-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-2 mb-10 justify-center">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-white" stroke="currentColor" strokeWidth={2.5}>
                <circle cx="12" cy="12" r="3" />
              </svg>
            </div>
            <span className="text-slate-900 font-bold text-xl">FocusSense</span>
          </div>

          <Outlet />

          <p className="mt-8 text-center text-xs text-slate-400">
            © 2026 FocusSense · <Link to="/" className="hover:text-primary transition-colors">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
