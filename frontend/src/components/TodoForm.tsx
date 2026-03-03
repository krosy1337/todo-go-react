import { Form, Input, Modal } from "antd";
import React, { useEffect } from "react";
import type { CreateTodoInput, Todo } from "../types";

const { TextArea } = Input;

interface TodoFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateTodoInput) => Promise<void>;
  initialData?: Todo | null;
}

export const TodoForm: React.FC<TodoFormProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
}) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      if (initialData) {
        form.setFieldsValue(initialData);
      } else {
        form.resetFields();
      }
    }
  }, [open, initialData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      await onSubmit(values);
      form.resetFields();
      onClose();
    } catch {
      console.log("Ошибка валидации");
    }
  };

  return (
    <Modal
      title={initialData ? "Редактировать задачу" : "Новая задача"}
      open={open}
      onCancel={onClose}
      onOk={handleSubmit}
      okText={initialData ? "Сохранить" : "Создать"}
      cancelText="Отмена"
    >
      <Form form={form} layout="vertical" autoComplete="off">
        <Form.Item
          label="Заголовок"
          name="title"
          rules={[
            { required: true, message: "Введите заголовок" },
            { max: 200, message: "Максимум 200 символов" },
          ]}
        >
          <Input placeholder="Название задачи" />
        </Form.Item>

        <Form.Item
          label="Описание"
          name="description"
          rules={[{ max: 1000, message: "Максимум 1000 символов" }]}
        >
          <TextArea rows={4} placeholder="Описание задачи (необязательно)" />
        </Form.Item>
      </Form>
    </Modal>
  );
};
