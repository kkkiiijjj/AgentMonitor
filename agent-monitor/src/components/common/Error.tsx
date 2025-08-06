import React from 'react';
import { Button } from 'antd';
import { ReloadOutlined, HomeOutlined } from '@ant-design/icons';

interface ErrorProps {
  status?: '403' | '404' | '500' | 'error';
  title?: string;
  subTitle?: string;
  showRetry?: boolean;
  showHome?: boolean;
  onRetry?: () => void;
  onGoHome?: () => void;
}

const Error: React.FC<ErrorProps> = ({
  status = 'error',
  title,
  subTitle,
  showRetry = true,
  showHome = false,
  onRetry,
  onGoHome,
}) => {
  const getDefaultTitle = () => {
    switch (status) {
      case '403':
        return '403';
      case '404':
        return '404';
      case '500':
        return '500';
      default:
        return '出错了';
    }
  };

  const getDefaultSubTitle = () => {
    switch (status) {
      case '403':
        return '抱歉，您没有权限访问此页面';
      case '404':
        return '抱歉，您访问的页面不存在';
      case '500':
        return '抱歉，服务器出错了';
      default:
        return '抱歉，出现了一些问题';
    }
  };

  const extra = [];
  
  if (showRetry) {
    extra.push(
      <Button
        key="retry"
        type="primary"
        icon={<ReloadOutlined />}
        onClick={onRetry}
      >
        重试
      </Button>
    );
  }

  if (showHome) {
    extra.push(
      <Button
        key="home"
        icon={<HomeOutlined />}
        onClick={onGoHome}
      >
        返回首页
      </Button>
    );
  }

  return (
    <div style={{ padding: '40px 0', textAlign: 'center' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 72, color: '#1890ff', margin: 0 }}>
          {title || getDefaultTitle()}
        </h1>
        <p style={{ fontSize: 16, color: '#666', margin: '16px 0' }}>
          {subTitle || getDefaultSubTitle()}
        </p>
      </div>
      <div>
        {extra}
      </div>
    </div>
  );
};

export default Error; 