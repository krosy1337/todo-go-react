import { message } from "antd";
import { create } from "zustand";
import { authApi } from "../api/client";
import type { LoginInput, RegisterInput, User } from "../types";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (data: LoginInput) => Promise<void>;
  register: (data: RegisterInput) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  checkAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem("token"),
  isAuthenticated: !!localStorage.getItem("token"),
  isLoading: false,
  error: null,

  checkAuth: () => {
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");
    if (token && userStr) {
      set({
        token,
        user: JSON.parse(userStr),
        isAuthenticated: true,
      });
    } else {
      set({
        token: null,
        user: null,
        isAuthenticated: false,
      });
    }
  },

  login: async (data: LoginInput) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.login(data);
      localStorage.setItem("token", response.token);
      localStorage.setItem("user", JSON.stringify(response.user));
      set({
        user: response.user,
        token: response.token,
        isAuthenticated: true,
        isLoading: false,
      });
      message.success("Вход выполнен успешно!");
    } catch (error) {
      const messageText =
        error instanceof Error ? error.message : "Ошибка входа";
      set({ error: messageText, isLoading: false });
      message.error(messageText);
      throw error;
    }
  },

  register: async (data: RegisterInput) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.register(data);
      localStorage.setItem("token", response.token);
      localStorage.setItem("user", JSON.stringify(response.user));
      set({
        user: response.user,
        token: response.token,
        isAuthenticated: true,
        isLoading: false,
      });
      message.success("Регистрация успешна!");
    } catch (error) {
      const messageText =
        error instanceof Error ? error.message : "Ошибка регистрации";
      set({ error: messageText, isLoading: false });
      message.error(messageText);
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      error: null,
    });
  },

  clearError: () => {
    set({ error: null });
  },
}));

export const checkAuth = () => useAuthStore.getState().checkAuth();
export const login = (data: LoginInput) => useAuthStore.getState().login(data);
export const register = (data: RegisterInput) =>
  useAuthStore.getState().register(data);
export const logout = () => useAuthStore.getState().logout();
export const clearError = () => useAuthStore.getState().clearError();
