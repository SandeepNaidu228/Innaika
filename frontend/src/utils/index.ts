import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { FocusCategory } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getFocusCategory(score: number): FocusCategory {
  if (score <= 30) return "Distracted";
  if (score <= 60) return "Partially Focused";
  if (score <= 80) return "Focused";
  return "Highly Focused";
}

export function getFocusColor(score: number): string {
  if (score <= 30) return "#EF4444";
  if (score <= 60) return "#F59E0B";
  if (score <= 80) return "#10B981";
  return "#059669";
}

export function getFocusBgClass(score: number): string {
  if (score <= 30) return "bg-red-100 text-red-700";
  if (score <= 60) return "bg-amber-100 text-amber-700";
  if (score <= 80) return "bg-emerald-100 text-emerald-700";
  return "bg-green-100 text-green-800";
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins < 60) return `${mins}m ${secs}s`;
  const hrs = Math.floor(mins / 60);
  const remainMins = mins % 60;
  return `${hrs}h ${remainMins}m`;
}

export function formatRelativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric", month: "short", day: "numeric",
  });
}

export function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString("en-US", {
    year: "numeric", month: "short", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export function getStatusBadgeClass(status: string): string {
  const map: Record<string, string> = {
    ACTIVE: "badge-success",
    COMPLETED: "badge-neutral",
    DRAFT: "badge-info",
    ARCHIVED: "badge-neutral",
    PENDING: "badge-warning",
    ACCEPTED: "badge-success",
    EXPIRED: "badge-danger",
    CANCELLED: "badge-danger",
    INVITED: "badge-info",
    JOINED: "badge-success",
    OFFLINE: "badge-neutral",
    REMOVED: "badge-danger",
  };
  return map[status] ?? "badge-neutral";
}
