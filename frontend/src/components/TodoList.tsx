import React from 'react';
import { List, Empty, Spin, Typography } from 'antd';
import type { Todo } from '../types';
import { TodoItem } from './TodoItem';

const { Title } = Typography;

interface TodoListProps {
  todos: Todo[];
  isLoading: boolean;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onEdit: (todo: Todo) => void;
}

export const TodoList: React.FC<TodoListProps> = ({
  todos,
  isLoading,
  onToggle,
  onDelete,
  onEdit,
}) => {
  if (isLoading && todos.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '48px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (todos.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '48px' }}>
        <Empty description="Нет задач" />
      </div>
    );
  }

  return (
    <div>
      <Title level={4} style={{ marginBottom: '16px' }}>
        Задачи ({todos.length})
      </Title>
      <List
        dataSource={todos}
        renderItem={(todo) => (
          <List.Item style={{ width: '100%', padding: 0 }}>
            <TodoItem
              todo={todo}
              onToggle={onToggle}
              onDelete={onDelete}
              onEdit={onEdit}
            />
          </List.Item>
        )}
      />
    </div>
  );
};
