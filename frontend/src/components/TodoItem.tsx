import React from 'react';
import { Button, Checkbox, Typography } from 'antd';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import type { Todo } from '../types';

const { Text, Paragraph } = Typography;

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onEdit: (todo: Todo) => void;
}

export const TodoItem: React.FC<TodoItemProps> = ({
  todo,
  onToggle,
  onDelete,
  onEdit,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        padding: '16px',
        borderBottom: '1px solid #f0f0f0',
        gap: '12px',
      }}
    >
      <Checkbox
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        style={{ marginTop: '2px' }}
      />
      <div style={{ flex: 1 }}>
        <Text
          delete={todo.completed}
          style={{ fontSize: '16px', display: 'block', marginBottom: '4px' }}
        >
          {todo.title}
        </Text>
        {todo.description && (
          <Paragraph
            type="secondary"
            style={{ marginBottom: 0, fontSize: '14px' }}
          >
            {todo.description}
          </Paragraph>
        )}
        <Text type="secondary" style={{ fontSize: '12px' }}>
          {new Date(todo.created_at).toLocaleDateString('ru-RU')}
        </Text>
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <Button
          type="text"
          icon={<EditOutlined />}
          onClick={() => onEdit(todo)}
        />
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => onDelete(todo.id)}
        />
      </div>
    </div>
  );
};
