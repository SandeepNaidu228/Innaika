import { Link } from "react-router-dom";
import { Eye } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-8 justify-center">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Eye className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-slate-900 text-lg">FocusSense</span>
        </div>
        <h1 className="text-headline-xl text-slate-900 mb-2">404</h1>
        <p className="text-slate-500 text-lg mb-8">This page doesn't exist</p>
        <Link to="/dashboard" className="btn-primary">Back to Dashboard</Link>
      </div>
    </div>
  );
}
