import api from "./api";
import type { LoginResponse, User, UserSettings } from "@/types";

export const authService = {
  register: async (name: string, email: string, password: string) => {
    const res = await api.post("/auth/register", { name, email, password });
    return res.data;
  },
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const res = await api.post<LoginResponse>("/auth/login", { email, password });
    return res.data;
  },
  me: async (): Promise<User> => {
    const res = await api.get<User>("/auth/me");
    return res.data;
  },
  logout: async () => {
    await api.post("/auth/logout");
  },
  updateProfile: async (data: { name?: string; avatar_url?: string }): Promise<User> => {
    const res = await api.patch<User>("/users/profile", data);
    return res.data;
  },
  changePassword: async (currentPassword: string, newPassword: string) => {
    const res = await api.patch("/users/password", { current_password: currentPassword, new_password: newPassword });
    return res.data;
  },
};

export const settingsService = {
  get: async (): Promise<UserSettings> => {
    const res = await api.get<UserSettings>("/settings");
    return res.data;
  },
  update: async (data: Partial<UserSettings>): Promise<UserSettings> => {
    const res = await api.patch<UserSettings>("/settings", data);
    return res.data;
  },
};
