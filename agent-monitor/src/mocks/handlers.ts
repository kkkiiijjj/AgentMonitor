import { http, HttpResponse } from 'msw';

export const handlers = [
  // 仪表盘关键指标
  http.get('/api/dashboard/metrics', () => {
    return HttpResponse.json({
      activeAgents: 12,
      todayConversations: 345,
      avgSatisfaction: 0.93,
      todayCost: 234.56,
    });
  }),
  // 仪表盘数据
  http.get('/api/dashboard', () => {
    return HttpResponse.json({
      activeAgents: 12,
      totalConversations: 2345,
      systemHealth: 'good',
      avgResponseTime: 1.2,
      successRate: 0.98,
      userSatisfaction: 0.93,
      cost: 1234.56,
    });
  }),
  // Agent 管理列表
  http.get('/api/agents', () => {
    return HttpResponse.json([
      { id: 1, name: '客服机器人', status: 'active', version: 'v1.2.0' },
      { id: 2, name: '内容助手', status: 'paused', version: 'v1.1.3' },
      { id: 3, name: '数据分析助手', status: 'active', version: 'v2.0.1' },
    ]);
  }),
  // 数据分析
  http.get('/api/analytics', () => {
    return HttpResponse.json({
      conversationTrends: [100, 120, 130, 110, 150, 170, 160],
      satisfactionTrends: [0.9, 0.92, 0.93, 0.91, 0.94, 0.95, 0.93],
      costTrends: [200, 220, 210, 230, 250, 240, 260],
    });
  }),
  // 仪表盘告警列表
  http.get('/api/alerts', () => {
    return HttpResponse.json([
      { id: 1, level: 'error', message: 'Agent-客服机器人 离线', time: '12:01:23' },
      { id: 2, level: 'warning', message: '今日对话量接近阈值', time: '11:58:10' },
      { id: 3, level: 'info', message: 'Agent-内容助手 升级成功', time: '11:45:00' },
    ]);
  }),
  // 系统设置（示例）
  http.get('/api/settings', () => {
    return HttpResponse.json({
      theme: 'light',
      notifications: true,
      version: '1.0.0',
    });
  }),
];