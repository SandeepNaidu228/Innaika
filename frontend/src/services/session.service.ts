import api from "./api";
import type { PersonalSession, FocusRecord, PersonalAnalytics, RoomAnalytics, Notification } from "@/types";

export const sessionService = {
  startPersonal: async (): Promise<{ sessionId: string }> => {
    const res = await api.post("/personal-sessions/start");
    return res.data.data;
  },
  endPersonal: async (id: string): Promise<PersonalSession> => {
    const res = await api.post(`/personal-sessions/${id}/end`);
    return res.data.data;
  },
  listPersonal: async (): Promise<PersonalSession[]> => {
    const res = await api.get<PersonalSession[]>("/personal-sessions");
    return res.data;
  },
  getPersonal: async (id: string): Promise<PersonalSession> => {
    const res = await api.get<PersonalSession>(`/personal-sessions/${id}`);
    return res.data;
  },
  startRoom: async (roomId: string): Promise<{ sessionId: string }> => {
    const res = await api.post(`/rooms/${roomId}/sessions/start`);
    return res.data.data;
  },
  endRoom: async (roomId: string, sessionId: string) => {
    await api.post(`/rooms/${roomId}/sessions/${sessionId}/end`);
  },
  joinRoom: async (roomId: string, sessionId: string) => {
    await api.post(`/rooms/${roomId}/sessions/${sessionId}/join`);
  },
  leaveRoom: async (roomId: string, sessionId: string) => {
    await api.post(`/rooms/${roomId}/sessions/${sessionId}/leave`);
  },
  storeFocusRecord: async (data: {
    session_id?: string;
    room_session_id?: string;
    focus_score: number;
    face_detected: boolean;
    eyes_open: boolean;
    head_direction: string;
  }) => {
    await api.post("/focus-records", data);
  },
  getFocusTimeline: async (sessionId: string): Promise<FocusRecord[]> => {
    const res = await api.get<FocusRecord[]>(`/focus-records/session/${sessionId}`);
    return res.data;
  },
};

export const analyticsService = {
  getPersonal: async (period = "weekly"): Promise<PersonalAnalytics> => {
    const res = await api.get<PersonalAnalytics>("/analytics/personal", { params: { period } });
    return res.data;
  },
  getRoom: async (roomId: string): Promise<RoomAnalytics> => {
    const res = await api.get<RoomAnalytics>(`/analytics/rooms/${roomId}`);
    return res.data;
  },
};

export const notificationService = {
  list: async (): Promise<Notification[]> => {
    const res = await api.get<Notification[]>("/notifications");
    return res.data;
  },
  markRead: async (id: string) => {
    await api.patch(`/notifications/${id}/read`);
  },
  markAllRead: async () => {
    await api.patch("/notifications/read-all");
  },
  delete: async (id: string) => {
    await api.delete(`/notifications/${id}`);
  },
};
