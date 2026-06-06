import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, ArrowLeft } from "lucide-react";
import { roomService } from "@/services/room.service";
import { useQueryClient } from "@tanstack/react-query";

const schema = z.object({
  name: z.string().min(3, "Room name must be at least 3 characters"),
  description: z.string().optional(),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function CreateRoomPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [error, setError] = useState("");

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setError("");
    try {
      const res = await roomService.create({
        name: data.name,
        description: data.description,
        start_date: data.start_date ? new Date(data.start_date).toISOString() : undefined,
        end_date: data.end_date ? new Date(data.end_date).toISOString() : undefined,
      });
      qc.invalidateQueries({ queryKey: ["rooms"] });
      navigate(`/rooms/${res.data.id}`);
    } catch (e: any) {
      setError(e?.response?.data?.detail ?? "Failed to create room.");
    }
  };

  return (
    <div className="max-w-xl animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="btn-ghost p-1.5">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-headline-sm text-slate-900">Create Room</h1>
          <p className="text-slate-500 text-sm mt-0.5">Set up a new focus monitoring room</p>
        </div>
      </div>

      <div className="card p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-input">{error}</div>
          )}

          <div>
            <label className="label">Room Name <span className="text-red-500">*</span></label>
            <input {...register("name")} className="input" placeholder="e.g. Machine Learning Class" />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="label">Description</label>
            <textarea
              {...register("description")}
              className="input resize-none"
              rows={3}
              placeholder="What is this room for?"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Start Date</label>
              <input {...register("start_date")} type="datetime-local" className="input" />
            </div>
            <div>
              <label className="label">End Date</label>
              <input {...register("end_date")} type="datetime-local" className="input" />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {isSubmitting ? "Creating..." : "Create Room"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
