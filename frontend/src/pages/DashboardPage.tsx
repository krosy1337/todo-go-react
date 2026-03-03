import { PlusOutlined } from "@ant-design/icons";
import { Button } from "antd";
import React, { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { TodoForm } from "../components/TodoForm";
import { TodoList } from "../components/TodoList";
import {
  createTodo,
  deleteTodo,
  fetchTodos,
  toggleComplete,
  updateTodo,
  useTodoStore,
} from "../store/todoStore";
import type { CreateTodoInput, Todo, UpdateTodoInput } from "../types";

export const DashboardPage: React.FC = () => {
  const { todos, isLoading } = useTodoStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleCreate = () => {
    setEditingTodo(null);
    setIsModalOpen(true);
  };

  const handleEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setIsModalOpen(true);
  };

  const handleSubmit = async (data: CreateTodoInput) => {
    if (editingTodo) {
      await updateTodo(editingTodo.id, data as UpdateTodoInput);
    } else {
      await createTodo(data);
    }
  };

  const handleToggle = async (id: number) => {
    await toggleComplete(id);
  };

  const handleDelete = async (id: number) => {
    await deleteTodo(id);
  };

  return (
    <Layout>
      <div style={{ marginBottom: "24px" }}>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleCreate}
          size="large"
        >
          Новая задача
        </Button>
      </div>

      <TodoList
        todos={todos}
        isLoading={isLoading}
        onToggle={handleToggle}
        onDelete={handleDelete}
        onEdit={handleEdit}
      />

      <TodoForm
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        initialData={editingTodo}
      />
    </Layout>
  );
};
