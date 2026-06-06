import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { settingsService } from "@/services/auth.service";
import { useForm } from "react-hook-form";
import { Sliders, Bell, Eye, Palette, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

export default function SettingsPage() {
  const qc = useQueryClient();
  const [saved, setSaved] = useState(false);
  const { data: settings, isLoading } = useQuery({ queryKey: ["settings"], queryFn: settingsService.get });

  const mutation = useMutation({
    mutationFn: settingsService.update,
    onSuccess: () => { setSaved(true); setTimeout(() => setSaved(false), 2000); qc.invalidateQueries({ queryKey: ["settings"] }); },
  });

  const { register, handleSubmit, reset, watch } = useForm({ defaultValues: settings });
  useEffect(() => { if (settings) reset(settings); }, [settings, reset]);

  if (isLoading) return <div className="animate-pulse space-y-4"><div className="h-8 bg-slate-200 rounded w-1/3"></div></div>;

  const Section = ({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) => (
    <div className="card p-6 space-y-4">
      <h2 className="font-semibold text-slate-900 flex items-center gap-2"><Icon className="w-4 h-4 text-primary" />{title}</h2>
      {children}
    </div>
  );

  const Toggle = ({ label, desc, name }: { label: string; desc?: string; name: string }) => (
    <div className="flex items-center justify-between py-1">
      <div>
        <p className="text-sm font-medium text-slate-900">{label}</p>
        {desc && <p className="text-xs text-slate-400">{desc}</p>}
      </div>
      <input type="checkbox" {...register(name as any)} className="accent-primary w-4 h-4 cursor-pointer" />
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-headline-sm text-slate-900">Settings</h1>
          <p className="text-slate-500 text-sm mt-0.5">Configure your FocusSense preferences</p>
        </div>
      </div>

      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
        <Section title="Focus Settings" icon={Sliders}>
          <div>
            <label className="label">Focus Threshold ({watch("focus_threshold") ?? 40}%)</label>
            <input {...register("focus_threshold", { valueAsNumber: true })} type="range" min={10} max={80} step={5} className="w-full accent-primary" />
            <p className="text-xs text-slate-400 mt-1">Alert when focus drops below this level</p>
          </div>
          <div>
            <label className="label">Warning Threshold ({watch("warning_threshold") ?? 30}%)</label>
            <input {...register("warning_threshold", { valueAsNumber: true })} type="range" min={5} max={50} step={5} className="w-full accent-primary" />
          </div>
        </Section>

        <Section title="Notifications" icon={Bell}>
          <Toggle label="Enable Notifications" desc="Receive focus alerts and session updates" name="notifications_enabled" />
          <Toggle label="Email Notifications" desc="Get reports and summaries by email" name="email_notifications" />
        </Section>

        <Section title="Camera & Privacy" icon={Eye}>
          <div className="bg-emerald-50 border border-emerald-200 rounded-input px-4 py-3 text-sm text-emerald-700">
            🔒 Your camera is <strong>always</strong> processed locally. No video ever leaves your device.
          </div>
        </Section>

        <Section title="Appearance" icon={Palette}>
          <div>
            <label className="label">Theme</label>
            <select {...register("theme")} className="input">
              <option value="SYSTEM">System (Auto)</option>
              <option value="LIGHT">Light</option>
              <option value="DARK">Dark</option>
            </select>
          </div>
        </Section>

        <button type="submit" disabled={mutation.isPending} className="btn-primary w-full">
          {mutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          {saved ? "✓ Settings Saved!" : mutation.isPending ? "Saving..." : "Save Settings"}
        </button>
      </form>
    </div>
  );
}
