import api from "./api";
import type { Room, Invitation, RoomParticipant } from "@/types";

export const roomService = {
  create: async (data: { name: string; description?: string; start_date?: string; end_date?: string }) => {
    const res = await api.post("/rooms", data);
    return res.data;
  },
  list: async (params?: { status?: string; search?: string; page?: number }): Promise<Room[]> => {
    const res = await api.get<Room[]>("/rooms", { params });
    return res.data;
  },
  get: async (id: string): Promise<Room> => {
    const res = await api.get<Room>(`/rooms/${id}`);
    return res.data;
  },
  update: async (id: string, data: Partial<Room>): Promise<Room> => {
    const res = await api.patch<Room>(`/rooms/${id}`, data);
    return res.data;
  },
  delete: async (id: string) => {
    await api.delete(`/rooms/${id}`);
  },
  invite: async (roomId: string, emails: string[]) => {
    const res = await api.post(`/rooms/${roomId}/invite`, { emails });
    return res.data;
  },
  listInvitations: async (roomId: string): Promise<Invitation[]> => {
    const res = await api.get<Invitation[]>(`/rooms/${roomId}/invitations`);
    return res.data;
  },
  listParticipants: async (roomId: string): Promise<RoomParticipant[]> => {
    const res = await api.get<RoomParticipant[]>(`/rooms/${roomId}/participants`);
    return res.data;
  },
  removeParticipant: async (roomId: string, userId: string) => {
    await api.delete(`/rooms/${roomId}/participants/${userId}`);
  },
};

export const invitationService = {
  accept: async (token: string) => {
    const res = await api.post(`/invitations/${token}/accept`);
    return res.data;
  },
  resend: async (id: string) => {
    const res = await api.post(`/invitations/${id}/resend`);
    return res.data;
  },
  cancel: async (id: string) => {
    await api.delete(`/invitations/${id}`);
  },
};
