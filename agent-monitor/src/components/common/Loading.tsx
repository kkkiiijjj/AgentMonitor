import React from 'react';
import { Spin, Skeleton } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';

interface LoadingProps {
  spinning?: boolean;
  tip?: string;
  size?: 'small' | 'default' | 'large';
  fullScreen?: boolean;
  skeleton?: boolean;
  rows?: number;
}

const Loading: React.FC<LoadingProps> = ({
  spinning = true,
  tip = '加载中...',
  size = 'default',
  fullScreen = false,
  skeleton = false,
  rows = 3,
}) => {
  if (skeleton) {
    return (
      <div style={{ padding: 24 }}>
        <Skeleton active paragraph={{ rows }} />
      </div>
    );
  }

  if (fullScreen) {
    return (
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(255, 255, 255, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
        }}
      >
        <Spin
          spinning={spinning}
          tip={tip}
          size={size}
          indicator={<LoadingOutlined style={{ fontSize: 24 }} spin />}
        />
      </div>
    );
  }

  return (
    <div style={{ textAlign: 'center', padding: '40px 0' }}>
      <Spin
        spinning={spinning}
        tip={tip}
        size={size}
        indicator={<LoadingOutlined style={{ fontSize: 24 }} spin />}
      />
    </div>
  );
};

export default Loading; 