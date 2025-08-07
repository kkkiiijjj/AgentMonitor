import { useState } from 'react';
import { Layout } from 'antd';
import { Outlet, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Layout/Sidebar';
import Header from './components/Layout/Header';
import './styles/global.css';
import Dashboard from './pages/Dashboard';

const { Content } = Layout;

// 页面组件
function Agents() {
  return <div className="card">Agent 管理</div>;
}

function Conversations() {
  return <div className="card">对话管理</div>;
}

function Analytics() {
  return <div className="card">数据分析</div>;
}

function Reports() {
  return <div className="card">数据报表</div>;
}

function Users() {
  return <div className="card">用户管理</div>;
}

function Notifications() {
  return <div className="card">通知中心</div>;
}

function Settings() {
  return <div className="card">系统设置</div>;
}

function BasicLayout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Layout style={{ minHeight: '100vh', display: 'flex' }}>
      <Sidebar collapsed={collapsed} />
      <Layout style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Header collapsed={collapsed} onCollapse={setCollapsed} />
        <Content 
          style={{ 
            flex: 1,
            overflow: 'auto',
            margin: '24px',
            padding: '24px',
            background: '#fff',
            borderRadius: '8px',
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<BasicLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="agents" element={<Agents />} />
        <Route path="conversations" element={<Conversations />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="reports" element={<Reports />} />
        <Route path="users" element={<Users />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="settings" element={<Settings />} />
        {/* path 定义访问路径（相对于父路由 /）
        element 指定要渲染的组件 */}
      </Route>
    </Routes>
  );
}

export default App;
