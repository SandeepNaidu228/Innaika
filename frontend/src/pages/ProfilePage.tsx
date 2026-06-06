import { useState } from "react";
import { useAuthStore } from "@/store/auth.store";
import { authService } from "@/services/auth.service";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { User, Shield, Key, Loader2, Check } from "lucide-react";
import { formatDate } from "@/utils";

const profileSchema = z.object({ name: z.string().min(2) });
const passwordSchema = z.object({
  current_password: z.string().min(1),
  new_password: z.string().min(8),
  confirm_password: z.string(),
}).refine((d) => d.new_password === d.confirm_password, { message: "Passwords don't match", path: ["confirm_password"] });

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [pwSuccess, setPwSuccess] = useState(false);
  const [pwError, setPwError] = useState("");

  const { register: pReg, handleSubmit: pSubmit, formState: { errors: pErr, isSubmitting: pLoading } } = useForm({ resolver: zodResolver(profileSchema), defaultValues: { name: user?.name ?? "" } });
  const { register: pwReg, handleSubmit: pwSubmit, formState: { errors: pwErr, isSubmitting: pwLoading }, reset: pwReset } = useForm({ resolver: zodResolver(passwordSchema) });

  const onProfile = async (data: { name: string }) => {
    const updated = await authService.updateProfile(data);
    updateUser(updated);
    setProfileSuccess(true);
    setTimeout(() => setProfileSuccess(false), 2000);
  };

  const onPassword = async (data: any) => {
    setPwError("");
    try {
      await authService.changePassword(data.current_password, data.new_password);
      setPwSuccess(true);
      pwReset();
      setTimeout(() => setPwSuccess(false), 2000);
    } catch (e: any) {
      setPwError(e?.response?.data?.detail ?? "Failed to change password");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <h1 className="text-headline-sm text-slate-900">Profile</h1>
        <p className="text-slate-500 text-sm mt-0.5">Manage your account details</p>
      </div>

      {/* Profile Card */}
      <div className="card p-6">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
          <div className="w-14 h-14 bg-primary rounded-full flex items-center justify-center text-white text-xl font-bold">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-slate-900 text-lg">{user?.name}</p>
            <p className="text-slate-500 text-sm">{user?.email}</p>
            <span className="badge badge-info mt-1">{user?.role}</span>
          </div>
        </div>

        <form onSubmit={pSubmit(onProfile)} className="space-y-4">
          <h2 className="font-semibold text-slate-900 flex items-center gap-2"><User className="w-4 h-4 text-primary" /> Personal Information</h2>
          <div>
            <label className="label">Full Name</label>
            <input {...pReg("name")} className="input" />
            {pErr.name && <p className="text-red-500 text-xs mt-1">{pErr.name.message}</p>}
          </div>
          <div>
            <label className="label">Email</label>
            <input value={user?.email} disabled className="input" />
          </div>
          <div>
            <label className="label">Member Since</label>
            <input value={user?.created_at ? formatDate(user.created_at) : "—"} disabled className="input" />
          </div>
          <button type="submit" disabled={pLoading} className="btn-primary">
            {pLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : profileSuccess ? <Check className="w-4 h-4" /> : null}
            {profileSuccess ? "Saved!" : "Save Changes"}
          </button>
        </form>
      </div>

      {/* Password */}
      <div className="card p-6">
        <form onSubmit={pwSubmit(onPassword)} className="space-y-4">
          <h2 className="font-semibold text-slate-900 flex items-center gap-2"><Key className="w-4 h-4 text-primary" /> Change Password</h2>
          {pwError && <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-input">{pwError}</div>}
          {["current_password", "new_password", "confirm_password"].map((f) => (
            <div key={f}>
              <label className="label">{f.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}</label>
              <input {...pwReg(f as any)} type="password" className="input" placeholder="••••••••" />
              {(pwErr as any)[f] && <p className="text-red-500 text-xs mt-1">{(pwErr as any)[f]?.message}</p>}
            </div>
          ))}
          <button type="submit" disabled={pwLoading} className="btn-primary">
            {pwLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : pwSuccess ? <Check className="w-4 h-4" /> : null}
            {pwSuccess ? "Password Updated!" : "Update Password"}
          </button>
        </form>
      </div>

      {/* Danger Zone */}
      <div className="card p-6 border-red-200">
        <h2 className="font-semibold text-red-600 flex items-center gap-2 mb-3"><Shield className="w-4 h-4" /> Danger Zone</h2>
        <p className="text-slate-500 text-sm mb-4">Permanently delete your account and all associated data.</p>
        <button className="btn-danger" onClick={() => confirm("Are you sure? This action cannot be undone.")}>Delete Account</button>
      </div>
    </div>
  );
}
