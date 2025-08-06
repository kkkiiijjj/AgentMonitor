import React, { useEffect, useState, useRef } from 'react';
import { Row, Col, Card, Statistic, message } from 'antd';
import { UsergroupAddOutlined, MessageOutlined, SmileOutlined, DollarOutlined, PieChartOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';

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

const Dashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [trends, setTrends] = useState<DashboardTrends | null>(null);
  const [agentStatus, setAgentStatus] = useState<AgentStatusData[]>([]);
  const [loading, setLoading] = useState(false);
  const [trendLoading, setTrendLoading] = useState(false);
  const [pieLoading, setPieLoading] = useState(false);
  const metricsTimer = useRef<NodeJS.Timeout | null>(null);
  const trendsTimer = useRef<NodeJS.Timeout | null>(null);
  const pieTimer = useRef<NodeJS.Timeout | null>(null);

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

  useEffect(() => {
    fetchMetrics();
    fetchTrends();
    fetchPie();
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
      <Row gutter={[24, 24]}>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic
              title="活跃 Agent 数量"
              value={metrics?.activeAgents ?? '-'}
              prefix={<UsergroupAddOutlined style={{ color: '#1890ff' }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic
              title="今日对话总数"
              value={metrics?.todayConversations ?? '-'}
              prefix={<MessageOutlined style={{ color: '#52c41a' }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic
              title="平均满意度"
              value={metrics ? `${(metrics.avgSatisfaction * 100).toFixed(1)}%` : '-'}
              prefix={<SmileOutlined style={{ color: '#faad14' }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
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
        <Col span={12}>
          <Card loading={trendLoading} style={{ height: 320 }}>
            <ReactECharts option={conversationOption} style={{ height: 260 }} />
          </Card>
        </Col>
        <Col span={12}>
          <Card loading={trendLoading} style={{ height: 320 }}>
            <ReactECharts option={costOption} style={{ height: 260 }} />
          </Card>
        </Col>
      </Row>
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col span={12}>
          <Card loading={pieLoading} style={{ height: 320 }}>
            <ReactECharts option={pieOption} style={{ height: 260 }} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;