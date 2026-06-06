// ── Users ──────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'HOST' | 'ADMIN';
  avatar_url?: string | null;
  created_at: string;
}

// ── Auth ───────────────────────────────────────────────────────────────────
export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

// ── Rooms ──────────────────────────────────────────────────────────────────
export type RoomStatus = 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';

export interface Room {
  id: string;
  host_id: string;
  name: string;
  description?: string | null;
  status: RoomStatus;
  start_date?: string | null;
  end_date?: string | null;
  created_at: string;
}

export interface RoomParticipant {
  id: string;
  room_id: string;
  user_id: string;
  status: 'INVITED' | 'JOINED' | 'ACTIVE' | 'OFFLINE' | 'REMOVED';
  joined_at?: string | null;
  last_seen?: string | null;
}

export interface Invitation {
  id: string;
  room_id: string;
  email: string;
  status: 'PENDING' | 'ACCEPTED' | 'EXPIRED' | 'CANCELLED';
  sent_at: string;
  accepted_at?: string | null;
  expires_at: string;
}

// ── Sessions ───────────────────────────────────────────────────────────────
export type SessionStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export interface PersonalSession {
  id: string;
  user_id: string;
  status: SessionStatus;
  started_at: string;
  ended_at?: string | null;
  duration_seconds?: number | null;
  average_focus?: number | null;
  max_focus?: number | null;
  min_focus?: number | null;
}

export interface RoomSession {
  id: string;
  room_id: string;
  host_id: string;
  status: 'SCHEDULED' | 'ACTIVE' | 'COMPLETED';
  started_at?: string | null;
  ended_at?: string | null;
  participant_count: number;
  average_focus?: number | null;
  created_at: string;
}

// ── Focus ──────────────────────────────────────────────────────────────────
export type HeadDirection = 'CENTER' | 'LEFT' | 'RIGHT' | 'UP' | 'DOWN';
export type FocusCategory = 'Distracted' | 'Partially Focused' | 'Focused' | 'Highly Focused';

export interface FocusRecord {
  id: string;
  focus_score: number;
  face_detected: boolean;
  eyes_open: boolean;
  head_direction: HeadDirection;
  created_at: string;
}

export interface FocusMetrics {
  score: number;
  faceDetected: boolean;
  eyesOpen: boolean;
  headDirection: HeadDirection;
  category: FocusCategory;
}

// ── Notifications ──────────────────────────────────────────────────────────
export type NotificationType =
  | 'LOW_FOCUS' | 'FACE_MISSING' | 'ROOM_INVITATION'
  | 'SESSION_STARTED' | 'SESSION_ENDED' | 'ROOM_STARTED' | 'ROOM_ENDED';

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

// ── Analytics ──────────────────────────────────────────────────────────────
export interface PersonalAnalytics {
  average_focus: number;
  focus_hours: number;
  session_count: number;
  period: string;
}

export interface RoomAnalytics {
  average_focus: number;
  participants: number;
  active_participants: number;
  distracted_count: number;
  attendance_rate: number;
}

// ── Settings ───────────────────────────────────────────────────────────────
export interface UserSettings {
  id: string;
  user_id: string;
  focus_threshold: number;
  warning_threshold: number;
  notifications_enabled: boolean;
  email_notifications: boolean;
  theme: 'LIGHT' | 'DARK' | 'SYSTEM';
}

// ── API Response ───────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
