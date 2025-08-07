import React, { useEffect, useState, useRef } from 'react';
import { Row, Col, Card, Statistic, message, Grid } from 'antd';
import { UsergroupAddOutlined, MessageOutlined, SmileOutlined, DollarOutlined, PieChartOutlined, AlertOutlined, PlusOutlined, ReloadOutlined, DownloadOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { Button, Space } from 'antd';

interface DashboardMetrics {
  activeAgents: number;
  todayConversations: number;
  avgSatisfaction: number;
  todayCost: number;
}

interface DashboardTrends {
  conversationTrends: number[];
  costTrends: number[];
}

interface AgentStatusData {
  status: string;
  value: number;
}

interface AlertItem {
  id: number;
  level: 'info' | 'warning' | 'error';
  message: string;
  time: string;
}

const Dashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [trends, setTrends] = useState<DashboardTrends | null>(null);
  const [agentStatus, setAgentStatus] = useState<AgentStatusData[]>([]);
  const [loading, setLoading] = useState(false);
  const [trendLoading, setTrendLoading] = useState(false);
  const [pieLoading, setPieLoading] = useState(false);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const metricsTimer = useRef<NodeJS.Timeout | null>(null);
  const trendsTimer = useRef<NodeJS.Timeout | null>(null);
  const pieTimer = useRef<NodeJS.Timeout | null>(null);
  const screens = Grid.useBreakpoint();

  // 自动刷新卡片和趋势图（每10秒）
  const fetchMetrics = () => {
    setLoading(true);
    console.log('Fetching metrics...');
    fetch('/api/dashboard/metrics')
      .then(res => {
        console.log('Metrics response status:', res.status);
        return res.json();
      })
      .then(data => {
        console.log('Metrics data:', data);
        setMetrics(data);
      })
      .catch((error) => {
        console.error('Metrics fetch error:', error);
        message.error('获取仪表盘数据失败');
      })
      .finally(() => setLoading(false));
  };
  const fetchTrends = () => {
    setTrendLoading(true);
    console.log('Fetching trends...');
    fetch('/api/analytics')
      .then(res => {
        console.log('Trends response status:', res.status);
        return res.json();
      })
      .then(data => {
        console.log('Trends data:', data);
        setTrends({
          conversationTrends: data.conversationTrends,
          costTrends: data.costTrends,
        });
      })
      .catch((error) => {
        console.error('Trends fetch error:', error);
        message.error('获取趋势数据失败');
      })
      .finally(() => setTrendLoading(false));
  };
  // 自动刷新饼图（每1分钟）
  const fetchPie = () => {
    setPieLoading(true);
    fetch('/api/agents')
      .then(res => res.json())
      .then((data) => {
        const statusMap: Record<string, number> = {};
        data.forEach((agent: { status: string }) => {
          statusMap[agent.status] = (statusMap[agent.status] || 0) + 1;
        });
        setAgentStatus(Object.entries(statusMap).map(([status, value]) => ({ status, value })));
      })
      .catch(() => {
        message.error('获取Agent状态分布失败');
      })
      .finally(() => setPieLoading(false));
  };

  // 获取告警列表（模拟API）
  const fetchAlerts = () => {
    setAlertsLoading(true);
    fetch('/api/alerts', { cache: 'no-store' })
      .then(res => {
        console.log('alerts status:', res.status);
        return res.json();
      })
      .then(data => {
        console.log('alerts data:', data);
        setAlerts(data);
      })
      .catch((e) => {
        console.error('alerts error:', e);
        message.error('获取告警列表失败');
      })
      .finally(() => {
        console.log('alerts loading set to false');
        setAlertsLoading(false);
      });
  };

  // 快捷操作按钮事件
  const handleCreateAgent = () => {
    message.info('新建 Agent 功能待实现');
  };
  const handleRefresh = () => {
    fetchMetrics();
    fetchTrends();
    fetchPie();
    fetchAlerts();
    message.success('数据已刷新');
  };
  const handleExport = () => {
    message.info('导出功能待实现');
  };

  useEffect(() => {
    fetchMetrics();
    fetchTrends();
    fetchPie();
    fetchAlerts();
    metricsTimer.current = setInterval(fetchMetrics, 10000);
    trendsTimer.current = setInterval(fetchTrends, 10000);
    pieTimer.current = setInterval(fetchPie, 60000);
    return () => {
      if (metricsTimer.current) clearInterval(metricsTimer.current);
      if (trendsTimer.current) clearInterval(trendsTimer.current);
      if (pieTimer.current) clearInterval(pieTimer.current);
    };
  }, []);

  const conversationOption = {
    animation: true,
    animationDuration: 800,
    animationEasing: 'cubicOut',
    title: { text: '对话量趋势', left: 'center', top: 10, textStyle: { fontSize: 16 } },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
    yAxis: { type: 'value' },
    series: [
      {
        name: '对话量',
        type: 'line',
        data: trends?.conversationTrends ?? [],
        smooth: true,
        lineStyle: { color: '#1890ff', width: 3 },
        areaStyle: { color: 'rgba(24,144,255,0.15)' },
        symbol: 'circle',
        symbolSize: 8,
        animation: true,
        animationDuration: 800,
      },
    ],
    grid: { left: 40, right: 20, top: 50, bottom: 30 },
  };

  const costOption = {
    animation: true,
    animationDuration: 800,
    animationEasing: 'cubicOut',
    title: { text: '成本变化', left: 'center', top: 10, textStyle: { fontSize: 16 } },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
    yAxis: { type: 'value' },
    series: [
      {
        name: '成本',
        type: 'bar',
        data: trends?.costTrends ?? [],
        itemStyle: { color: '#ff4d4f' },
        barWidth: 24,
        animation: true,
        animationDuration: 800,
      },
    ],
    grid: { left: 40, right: 20, top: 50, bottom: 30 },
  };

  const pieOption = {
    animation: true,
    animationDuration: 800,
    animationEasing: 'cubicOut',
    title: { text: 'Agent 状态分布', left: 'center', top: 10, textStyle: { fontSize: 16 } },
    tooltip: { trigger: 'item' },
    legend: { bottom: 0, left: 'center' },
    series: [
      {
        name: '状态分布',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        label: { show: true, position: 'outside', formatter: '{b}: {c} ({d}%)' },
        labelLine: { show: true },
        data: agentStatus.map(item => ({ value: item.value, name: item.status })),
        emphasis: {
          itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.2)' },
        },
        animation: true,
        animationDuration: 800,
      },
    ],
  };

  return (
    <div>
      <div style={{ display: 'flex', flexDirection: screens.md ? 'row' : 'column', justifyContent: 'space-between', alignItems: screens.md ? 'center' : 'stretch', marginBottom: 24, gap: screens.md ? 0 : 16 }}>
        <h2 style={{ margin: 0, fontWeight: 600, fontSize: 20 }}>仪表盘总览</h2>
        <Space direction={screens.md ? 'horizontal' : 'vertical'} style={{ width: screens.md ? 'auto' : '100%' }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreateAgent} block={!screens.md}>新建 Agent</Button>
          <Button icon={<ReloadOutlined />} onClick={handleRefresh} block={!screens.md}>刷新</Button>
          <Button icon={<DownloadOutlined />} onClick={handleExport} block={!screens.md}>导出</Button>
        </Space>
      </div>
      <Row gutter={[24, 24]}>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic
              title="活跃 Agent 数量"
              value={metrics?.activeAgents ?? '-'}
              prefix={<UsergroupAddOutlined style={{ color: '#1890ff' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic
              title="今日对话总数"
              value={metrics?.todayConversations ?? '-'}
              prefix={<MessageOutlined style={{ color: '#52c41a' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic
              title="平均满意度"
              value={metrics ? `${(metrics.avgSatisfaction * 100).toFixed(1)}%` : '-'}
              prefix={<SmileOutlined style={{ color: '#faad14' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic
              title="今日成本"
              value={metrics ? `¥${metrics.todayCost.toFixed(2)}` : '-'}
              prefix={<DollarOutlined style={{ color: '#ff4d4f' }} />}
            />
          </Card>
        </Col>
      </Row>
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col xs={24} md={12}>
          <Card loading={trendLoading} style={{ height: screens.md ? 320 : 'auto' }}>
            <ReactECharts option={conversationOption} style={{ height: 260, minWidth: 0 }} />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card loading={trendLoading} style={{ height: screens.md ? 320 : 'auto' }}>
            <ReactECharts option={costOption} style={{ height: 260, minWidth: 0 }} />
          </Card>
        </Col>
      </Row>
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col xs={24} md={12}>
          <Card loading={pieLoading} style={{ height: screens.md ? 320 : 'auto' }}>
            <ReactECharts option={pieOption} style={{ height: 260, minWidth: 0 }} />
          </Card>
        </Col>
      </Row>
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col xs={24} md={12}>
          <Card title={<><AlertOutlined style={{ color: '#faad14', marginRight: 8 }} />告警列表</>} loading={alertsLoading} style={{ height: screens.md ? 320 : 'auto' }}>
            {alerts.length === 0 ? (
              <div style={{ color: '#aaa', textAlign: 'center', marginTop: 40 }}>暂无告警</div>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {alerts.map(alert => (
                  <li key={alert.id} style={{
                    marginBottom: 16,
                    padding: 12,
                    borderRadius: 6,
                    background: alert.level === 'error' ? '#fff2f0' : alert.level === 'warning' ? '#fffbe6' : '#f6ffed',
                    color: alert.level === 'error' ? '#ff4d4f' : alert.level === 'warning' ? '#faad14' : '#52c41a',
                    border: `1px solid ${alert.level === 'error' ? '#ffccc7' : alert.level === 'warning' ? '#ffe58f' : '#b7eb8f'}`,
                    fontWeight: 500,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                  }}>
                    <span>{alert.message}</span>
                    <span style={{ fontSize: 12, color: '#888', marginLeft: 16 }}>{alert.time}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;