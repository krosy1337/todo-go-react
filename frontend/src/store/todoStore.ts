import { message } from "antd";
import { create } from "zustand";
import { todosApi } from "../api/client";
import type { CreateTodoInput, Todo, UpdateTodoInput } from "../types";

interface TodoState {
  todos: Todo[];
  isLoading: boolean;
  error: string | null;

  fetchTodos: () => Promise<void>;
  createTodo: (data: CreateTodoInput) => Promise<void>;
  updateTodo: (id: number, data: UpdateTodoInput) => Promise<void>;
  toggleComplete: (id: number) => Promise<void>;
  deleteTodo: (id: number) => Promise<void>;
  clearError: () => void;
}

export const useTodoStore = create<TodoState>((set) => ({
  todos: [],
  isLoading: false,
  error: null,

  fetchTodos: async () => {
    set({ isLoading: true, error: null });
    try {
      const todos = await todosApi.getAll();
      set({ todos, isLoading: false });
    } catch (error) {
      const messageText =
        error instanceof Error ? error.message : "Ошибка загрузки задач";
      set({ error: messageText, isLoading: false });
      message.error(messageText);
    }
  },

  createTodo: async (data: CreateTodoInput) => {
    set({ isLoading: true, error: null });
    try {
      const newTodo = await todosApi.create(data);
      set((state) => ({
        todos: [newTodo, ...state.todos],
        isLoading: false,
      }));
      message.success("Задача создана");
    } catch (error) {
      const messageText =
        error instanceof Error ? error.message : "Ошибка создания задачи";
      set({ error: messageText, isLoading: false });
      message.error(messageText);
      throw error;
    }
  },

  updateTodo: async (id: number, data: UpdateTodoInput) => {
    try {
      const updatedTodo = await todosApi.update(id, data);
      set((state) => ({
        todos: state.todos.map((todo) => (todo.id === id ? updatedTodo : todo)),
      }));
      message.success("Задача обновлена");
    } catch (error) {
      const messageText =
        error instanceof Error ? error.message : "Ошибка обновления задачи";
      set({ error: messageText });
      message.error(messageText);
      throw error;
    }
  },

  toggleComplete: async (id: number) => {
    try {
      const updatedTodo = await todosApi.toggleComplete(id);
      set((state) => ({
        todos: state.todos.map((todo) => (todo.id === id ? updatedTodo : todo)),
      }));
    } catch (error) {
      const messageText =
        error instanceof Error ? error.message : "Ошибка изменения статуса";
      set({ error: messageText });
      message.error(messageText);
      throw error;
    }
  },

  deleteTodo: async (id: number) => {
    try {
      await todosApi.delete(id);
      set((state) => ({
        todos: state.todos.filter((todo) => todo.id !== id),
      }));
      message.success("Задача удалена");
    } catch (error) {
      const messageText =
        error instanceof Error ? error.message : "Ошибка удаления задачи";
      set({ error: messageText });
      message.error(messageText);
      throw error;
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));

export const fetchTodos = () => useTodoStore.getState().fetchTodos();
export const createTodo = (data: CreateTodoInput) =>
  useTodoStore.getState().createTodo(data);
export const updateTodo = (id: number, data: UpdateTodoInput) =>
  useTodoStore.getState().updateTodo(id, data);
export const toggleComplete = (id: number) =>
  useTodoStore.getState().toggleComplete(id);
export const deleteTodo = (id: number) =>
  useTodoStore.getState().deleteTodo(id);
export const clearError = () => useTodoStore.getState().clearError();
