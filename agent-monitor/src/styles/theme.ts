export const theme = {
  // 主色调
  primaryColor: '#1890ff',
  primaryColorHover: '#40a9ff',
  primaryColorActive: '#096dd9',
  
  // 辅助色
  successColor: '#52c41a',
  warningColor: '#faad14',
  errorColor: '#ff4d4f',
  infoColor: '#1890ff',
  
  // 中性色
  textColor: '#262626',
  textColorSecondary: '#8c8c8c',
  textColorDisabled: '#bfbfbf',
  borderColor: '#d9d9d9',
  backgroundColor: '#f5f5f5',
  
  // 布局相关
  headerHeight: 64,
  sidebarWidth: 256,
  sidebarCollapsedWidth: 80,
  
  // 阴影
  boxShadow: '0 1px 4px rgba(0,21,41,.08)',
  boxShadowCard: '0 1px 2px -2px rgba(0,0,0,0.16), 0 3px 6px 0 rgba(0,0,0,0.12), 0 5px 12px 4px rgba(0,0,0,0.09)',
  
  // 圆角
  borderRadius: 6,
  borderRadiusLG: 8,
  
  // 间距
  padding: 16,
  paddingLG: 24,
  margin: 16,
  marginLG: 24,
};

export const darkTheme = {
  ...theme,
  backgroundColor: '#141414',
  textColor: '#ffffff',
  textColorSecondary: '#a6a6a6',
  borderColor: '#434343',
}; 