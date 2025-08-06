import { rest } from 'msw';

export const handlers = [
  // 仪表盘数据
  rest.get('/api/dashboard', (req, res, ctx) => {
    return res(
      ctx.json({
        activeAgents: 12,
        totalConversations: 2345,
        systemHealth: 'good',
        avgResponseTime: 1.2,
        successRate: 0.98,
        userSatisfaction: 0.93,
        cost: 1234.56,
      })
    );
  }),
  // Agent 管理列表
  rest.get('/api/agents', (req, res, ctx) => {
    return res(
      ctx.json([
        { id: 1, name: '客服机器人', status: 'active', version: 'v1.2.0' },
        { id: 2, name: '内容助手', status: 'paused', version: 'v1.1.3' },
        { id: 3, name: '数据分析助手', status: 'active', version: 'v2.0.1' },
      ])
    );
  }),
  // 数据分析
  rest.get('/api/analytics', (req, res, ctx) => {
    return res(
      ctx.json({
        conversationTrends: [100, 120, 130, 110, 150, 170, 160],
        satisfactionTrends: [0.9, 0.92, 0.93, 0.91, 0.94, 0.95, 0.93],
        costTrends: [200, 220, 210, 230, 250, 240, 260],
      })
    );
  }),
  // 系统设置（示例）
  rest.get('/api/settings', (req, res, ctx) => {
    return res(
      ctx.json({
        theme: 'light',
        notifications: true,
        version: '1.0.0',
      })
    );
  }),
];