import { Button, Form, Input, Typography } from "antd";
import { useNavigate } from "react-router-dom";
import { clearError, login, register, useAuthStore } from "../store/authStore";

const { Title } = Typography;

interface AuthFormProps {
  mode: "login" | "register";
}

export const AuthForm: React.FC<AuthFormProps> = ({ mode }) => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { isLoading } = useAuthStore();

  const handleSubmit = async (values: { email: string; password: string }) => {
    clearError();
    if (mode === "login") {
      await login(values);
      navigate("/");
    } else {
      await register(values);
      navigate("/");
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "0 auto", padding: "24px" }}>
      <Title level={2} style={{ textAlign: "center" }}>
        {mode === "login" ? "Вход" : "Регистрация"}
      </Title>
      <Form
        form={form}
        name="auth"
        onFinish={handleSubmit}
        layout="vertical"
        autoComplete="off"
      >
        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: "Введите email" },
            { type: "email", message: "Некорректный email" },
          ]}
        >
          <Input placeholder="example@mail.com" />
        </Form.Item>

        <Form.Item
          label="Пароль"
          name="password"
          rules={[
            { required: true, message: "Введите пароль" },
            { min: 6, message: "Пароль должен содержать минимум 6 символов" },
          ]}
        >
          <Input.Password placeholder="••••••••" />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={isLoading} block>
            {mode === "login" ? "Войти" : "Зарегистрироваться"}
          </Button>
        </Form.Item>
      </Form>

      <div style={{ textAlign: "center" }}>
        {mode === "login" ? (
          <span>
            Нет аккаунта?{" "}
            <Button type="link" onClick={() => navigate("/register")}>
              Зарегистрироваться
            </Button>
          </span>
        ) : (
          <span>
            Уже есть аккаунт?{" "}
            <Button type="link" onClick={() => navigate("/login")}>
              Войти
            </Button>
          </span>
        )}
      </div>
    </div>
  );
};
