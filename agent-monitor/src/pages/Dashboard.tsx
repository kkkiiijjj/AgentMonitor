import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { Row, Col, Card, Statistic, message, Grid, Button, Space } from 'antd';
import { UsergroupAddOutlined, MessageOutlined, SmileOutlined, DollarOutlined, AlertOutlined, PlusOutlined, ReloadOutlined, DownloadOutlined } from '@ant-design/icons';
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

interface AlertItem {
  id: number;
  level: 'info' | 'warning' | 'error';
  message: string;
  time: string;
}

// 数据缓存
const dataCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5分钟缓存

// 防抖函数
const debounce = (func: Function, delay: number) => {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: any[]) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

// 获取缓存数据或从API获取
const getCachedData = async (key: string, fetchFn: () => Promise<any>) => {
  const cached = dataCache.get(key);
  const now = Date.now();
  
  if (cached && (now - cached.timestamp) < CACHE_DURATION) {
    return cached.data;
  }
  
  const data = await fetchFn();
  dataCache.set(key, { data, timestamp: now });
  return data;
};

const Dashboard: React.FC = React.memo(() => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [trends, setTrends] = useState<DashboardTrends | null>(null);
  const [agentStatus, setAgentStatus] = useState<AgentStatusData[]>([]);
  const [loading, setLoading] = useState(false);
  const [trendLoading, setTrendLoading] = useState(false);
  const [pieLoading, setPieLoading] = useState(false);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(false);
  
  const metricsTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const trendsTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const pieTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const isMounted = useRef(true);
  const screens = Grid.useBreakpoint();

  // 优化的数据获取函数
  const fetchMetrics = useCallback(async () => {
    if (!isMounted.current) return;
    
    setLoading(true);
    try {
      const data = await getCachedData('metrics', () => fetch('/api/dashboard/metrics').then(res => res.json()));
      if (isMounted.current) {
        setMetrics(data);
      }
    } catch (error) {
      console.error('Metrics fetch error:', error);
      if (isMounted.current) {
        message.error('获取仪表盘数据失败');
      }
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  }, []);

  const fetchTrends = useCallback(async () => {
    if (!isMounted.current) return;
    
    setTrendLoading(true);
    try {
      const data = await getCachedData('trends', () => fetch('/api/analytics').then(res => res.json()));
      if (isMounted.current) {
        setTrends({
          conversationTrends: data.conversationTrends,
          costTrends: data.costTrends,
        });
      }
    } catch (error) {
      console.error('Trends fetch error:', error);
      if (isMounted.current) {
        message.error('获取趋势数据失败');
      }
    } finally {
      if (isMounted.current) {
        setTrendLoading(false);
      }
    }
  }, []);

  const fetchPie = useCallback(async () => {
    if (!isMounted.current) return;
    
    setPieLoading(true);
    try {
      const data = await getCachedData('agents', () => fetch('/api/agents').then(res => res.json()));
      if (isMounted.current) {
        const statusMap: Record<string, number> = {};
        data.forEach((agent: { status: string }) => {
          statusMap[agent.status] = (statusMap[agent.status] || 0) + 1;
        });
        setAgentStatus(Object.entries(statusMap).map(([status, value]) => ({ status, value })));
      }
    } catch (error) {
      console.error('Pie chart fetch error:', error);
      if (isMounted.current) {
        message.error('获取Agent状态分布失败');
      }
    } finally {
      if (isMounted.current) {
        setPieLoading(false);
      }
    }
  }, []);

  const fetchAlerts = useCallback(async () => {
    if (!isMounted.current) return;
    
    setAlertsLoading(true);
    try {
      const data = await fetch('/api/alerts', { cache: 'no-store' }).then(res => res.json());
      if (isMounted.current) {
        setAlerts(data);
      }
    } catch (error) {
      console.error('Alerts fetch error:', error);
      if (isMounted.current) {
        message.error('获取告警列表失败');
      }
    } finally {
      if (isMounted.current) {
        setAlertsLoading(false);
      }
    }
  }, []);

  // 防抖的刷新函数
  const debouncedRefresh = useMemo(
    () => debounce(() => {
      fetchMetrics();
      fetchTrends();
      fetchPie();
      fetchAlerts();
      message.success('数据已刷新');
    }, 300),
    [fetchMetrics, fetchTrends, fetchPie, fetchAlerts]
  );

  // 快捷操作按钮事件
  const handleCreateAgent = useCallback(() => {
    message.info('新建 Agent 功能待实现');
  }, []);

  const handleRefresh = useCallback(() => {
    debouncedRefresh();
  }, [debouncedRefresh]);

  const handleExport = useCallback(() => {
    message.info('导出功能待实现');
  }, []);

  // 优化的图表配置
  const conversationOption = useMemo(() => ({
    animation: true,
    animationDuration: 600,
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
        symbolSize: 6,
        animation: true,
        animationDuration: 600,
      },
    ],
    grid: { left: 40, right: 20, top: 50, bottom: 30 },
  }), [trends?.conversationTrends]);

  const costOption = useMemo(() => ({
    animation: true,
    animationDuration: 600,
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
        barWidth: 20,
        animation: true,
        animationDuration: 600,
      },
    ],
    grid: { left: 40, right: 20, top: 50, bottom: 30 },
  }), [trends?.costTrends]);

  const pieOption = useMemo(() => ({
    animation: true,
    animationDuration: 600,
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
        animationDuration: 600,
      },
    ],
  }), [agentStatus]);

  // 优化的告警列表渲染
  const alertList = useMemo(() => {
    if (alerts.length === 0) {
      return (
        <div style={{ color: '#aaa', textAlign: 'center', marginTop: 40 }}>暂无告警</div>
      );
    }

    return (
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
    );
  }, [alerts]);

  // 优化的统计卡片
  const metricCards = useMemo(() => [
    {
      title: "活跃 Agent 数量",
      value: metrics?.activeAgents ?? '-',
      prefix: <UsergroupAddOutlined style={{ color: '#1890ff' }} />,
    },
    {
      title: "今日对话总数",
      value: metrics?.todayConversations ?? '-',
      prefix: <MessageOutlined style={{ color: '#52c41a' }} />,
    },
    {
      title: "平均满意度",
      value: metrics ? `${(metrics.avgSatisfaction * 100).toFixed(1)}%` : '-',
      prefix: <SmileOutlined style={{ color: '#faad14' }} />,
    },
    {
      title: "今日成本",
      value: metrics ? `¥${metrics.todayCost.toFixed(2)}` : '-',
      prefix: <DollarOutlined style={{ color: '#ff4d4f' }} />,
    },
  ], [metrics]);

  useEffect(() => {
    isMounted.current = true;
    
    // 初始数据加载
    fetchMetrics();
    fetchTrends();
    fetchPie();
    fetchAlerts();
    
    // 设置定时器
    metricsTimer.current = setInterval(fetchMetrics, 10000);
    trendsTimer.current = setInterval(fetchTrends, 10000);
    pieTimer.current = setInterval(fetchPie, 60000);
    
    return () => {
      isMounted.current = false;
      if (metricsTimer.current) clearInterval(metricsTimer.current);
      if (trendsTimer.current) clearInterval(trendsTimer.current);
      if (pieTimer.current) clearInterval(pieTimer.current);
    };
  }, [fetchMetrics, fetchTrends, fetchPie, fetchAlerts]);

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
        {metricCards.map((card, index) => (
          <Col xs={24} sm={12} md={6} key={index}>
            <Card loading={loading}>
              <Statistic
                title={card.title}
                value={card.value}
                prefix={card.prefix}
              />
            </Card>
          </Col>
        ))}
      </Row>
      
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col xs={24} md={12}>
          <Card loading={trendLoading} style={{ height: screens.md ? 320 : 'auto' }}>
            <ReactECharts 
              option={conversationOption} 
              style={{ height: 260, minWidth: 0 }}
              opts={{ renderer: 'canvas' }}
              notMerge={true}
            />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card loading={trendLoading} style={{ height: screens.md ? 320 : 'auto' }}>
            <ReactECharts 
              option={costOption} 
              style={{ height: 260, minWidth: 0 }}
              opts={{ renderer: 'canvas' }}
              notMerge={true}
            />
          </Card>
        </Col>
      </Row>
      
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col xs={24} md={12}>
          <Card loading={pieLoading} style={{ height: screens.md ? 320 : 'auto' }}>
            <ReactECharts 
              option={pieOption} 
              style={{ height: 260, minWidth: 0 }}
              opts={{ renderer: 'canvas' }}
              notMerge={true}
            />
          </Card>
        </Col>
      </Row>
      
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col xs={24} md={12}>
          <Card title={<><AlertOutlined style={{ color: '#faad14', marginRight: 8 }} />告警列表</>} loading={alertsLoading} style={{ height: screens.md ? 320 : 'auto' }}>
            {alertList}
          </Card>
        </Col>
      </Row>
    </div>
  );
});

Dashboard.displayName = 'Dashboard';

export default Dashboard;