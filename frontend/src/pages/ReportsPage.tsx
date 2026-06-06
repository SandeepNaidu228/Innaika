import { FileText, Download } from "lucide-react";
import { Link } from "react-router-dom";

export default function ReportsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-headline-sm text-slate-900">Reports</h1>
        <p className="text-slate-500 text-sm mt-0.5">Generate and download your focus reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { title: "Personal Report", desc: "Your personal focus analytics for any time period", icon: FileText },
          { title: "Room Report", desc: "Engagement analytics for your rooms and participants", icon: FileText },
        ].map((r) => (
          <div key={r.title} className="card p-6 flex flex-col gap-4">
            <div className="p-2.5 bg-primary-50 rounded-lg w-fit">
              <r.icon className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">{r.title}</h3>
              <p className="text-slate-500 text-sm mt-1">{r.desc}</p>
            </div>
            <div className="flex gap-2 mt-auto">
              <button className="btn-primary flex-1 text-sm">
                <Download className="w-4 h-4" /> PDF
              </button>
              <button className="btn-secondary flex-1 text-sm">
                <Download className="w-4 h-4" /> CSV
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="card p-8 text-center">
        <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <p className="text-slate-500 font-medium">No reports generated yet</p>
        <p className="text-slate-400 text-sm mt-1">Generate a report above to download it here</p>
      </div>
    </div>
  );
}
