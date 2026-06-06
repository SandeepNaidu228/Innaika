import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Plus, Search, Users, Calendar, MoreVertical, Edit, Trash2, ExternalLink } from "lucide-react";
import { roomService } from "@/services/room.service";
import { useState } from "react";
import { formatDate, getStatusBadgeClass } from "@/utils";
import { useAuthStore } from "@/store/auth.store";

export default function RoomsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const user = useAuthStore((s) => s.user);
  const qc = useQueryClient();

  const { data: rooms = [], isLoading } = useQuery({
    queryKey: ["rooms", search, statusFilter],
    queryFn: () => roomService.list({ search: search || undefined, status: statusFilter || undefined }),
  });

  const deleteMutation = useMutation({
    mutationFn: roomService.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["rooms"] }),
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-headline-sm text-slate-900">Rooms</h1>
          <p className="text-slate-500 text-sm mt-0.5">Manage your focus monitoring rooms</p>
        </div>
        {user?.role === "HOST" && (
          <Link to="/rooms/create" className="btn-primary">
            <Plus className="w-4 h-4" />
            Create Room
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search rooms..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-9"
          />
        </div>
        <div className="flex gap-2">
          {["", "ACTIVE", "DRAFT", "COMPLETED"].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition-all ${
                statusFilter === s
                  ? "bg-primary text-white border-primary"
                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
              }`}
            >
              {s === "" ? "All" : s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Rooms Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-3/4 mb-3"></div>
              <div className="h-3 bg-slate-100 rounded w-full mb-4"></div>
              <div className="flex gap-2">
                <div className="h-5 bg-slate-100 rounded-full w-16"></div>
              </div>
            </div>
          ))}
        </div>
      ) : rooms.length === 0 ? (
        <div className="card py-16 text-center">
          <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-600 font-medium">No rooms found</p>
          <p className="text-slate-400 text-sm mt-1">
            {user?.role === "HOST" ? "Create your first room to get started" : "You haven't joined any rooms yet"}
          </p>
          {user?.role === "HOST" && (
            <Link to="/rooms/create" className="btn-primary mt-4 inline-flex">Create Room</Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rooms.map((room) => (
            <div key={room.id} className="card-interactive p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-900 truncate">{room.name}</h3>
                  {room.description && (
                    <p className="text-slate-500 text-xs mt-1 line-clamp-2">{room.description}</p>
                  )}
                </div>
                <span className={`badge ml-2 shrink-0 ${getStatusBadgeClass(room.status)}`}>
                  {room.status.charAt(0) + room.status.slice(1).toLowerCase()}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatDate(room.created_at)}
                </span>
              </div>

              <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                <Link to={`/rooms/${room.id}`} className="btn-secondary flex-1 py-1.5 text-xs justify-center">
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open
                </Link>
                {room.host_id === user?.id && (
                  <>
                    <Link to={`/rooms/${room.id}`} className="btn-ghost p-1.5">
                      <Edit className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => { if (confirm("Delete this room?")) deleteMutation.mutate(room.id); }}
                      className="btn-ghost p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
