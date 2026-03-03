import { LogoutOutlined, UserOutlined } from "@ant-design/icons";
import { Layout as AntLayout, Button, Space, Typography } from "antd";
import React from "react";
import { useNavigate } from "react-router-dom";
import { logout, useAuthStore } from "../store/authStore";

const { Header, Content } = AntLayout;
const { Title, Text } = Typography;

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <AntLayout style={{ minHeight: "100vh" }}>
      <Header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "#fff",
          padding: "0 24px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Title level={4} style={{ margin: 0 }}>
            Todo App
          </Title>
        </div>
        <Space>
          {user && (
            <Text
              type="secondary"
              style={{ display: "flex", alignItems: "center", gap: "4px" }}
            >
              <UserOutlined />
              {user.email}
            </Text>
          )}
          <Button onClick={handleLogout} icon={<LogoutOutlined />}>
            Выход
          </Button>
        </Space>
      </Header>
      <Content
        style={{
          padding: "24px",
          maxWidth: 800,
          margin: "0 auto",
          width: "100%",
        }}
      >
        {children}
      </Content>
    </AntLayout>
  );
};
