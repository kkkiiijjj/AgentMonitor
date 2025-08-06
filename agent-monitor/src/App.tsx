import { Layout, Menu } from 'antd';
import { Outlet, Routes, Route, Link, Navigate } from 'react-router-dom';
import { useState } from 'react';
import {
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  DashboardOutlined,
  RobotOutlined,
  BarChartOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import './App.css';

const { Header, Sider, Content } = Layout;

function Dashboard() {
  return <div>仪表盘（Dashboard）</div>;
}
function Agents() {
  return <div>Agent 管理</div>;
}
function Analytics() {
  return <div>数据分析</div>;
}
function Settings() {
  return <div>系统设置</div>;
}

function BasicLayout() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed}>
        <div className="logo" style={{ height: 32, margin: 16, background: 'rgba(255,255,255,0.2)' }} />
        <Menu theme="dark" mode="inline" defaultSelectedKeys={['dashboard']}>
          <Menu.Item key="dashboard" icon={<DashboardOutlined />}>
            <Link to="/dashboard">仪表盘</Link>
          </Menu.Item>
          <Menu.Item key="agents" icon={<RobotOutlined />}>
            <Link to="/agents">Agent 管理</Link>
          </Menu.Item>
          <Menu.Item key="analytics" icon={<BarChartOutlined />}>
            <Link to="/analytics">数据分析</Link>
          </Menu.Item>
          <Menu.Item key="settings" icon={<SettingOutlined />}>
            <Link to="/settings">系统设置</Link>
          </Menu.Item>
        </Menu>
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: 0, textAlign: 'center', fontWeight: 'bold', fontSize: 18 }}>
          AI Agent 智能运营管理平台
        </Header>
        <Content style={{ margin: '16px' }}>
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
        <Route path="analytics" element={<Analytics />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export default App;
