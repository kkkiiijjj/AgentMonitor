import React from 'react';
import { Empty as AntEmpty, Button } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';

interface EmptyProps {
  description?: string;
  image?: string;
  showButton?: boolean;
  buttonText?: string;
  onButtonClick?: () => void;
  buttonType?: 'add' | 'reload';
}

const Empty: React.FC<EmptyProps> = ({
  description = '暂无数据',
  image,
  showButton = false,
  buttonText,
  onButtonClick,
  buttonType = 'add',
}) => {
  const getButtonIcon = () => {
    return buttonType === 'add' ? <PlusOutlined /> : <ReloadOutlined />;
  };

  const getDefaultButtonText = () => {
    return buttonType === 'add' ? '添加数据' : '重新加载';
  };

  return (
    <div style={{ padding: '40px 0', textAlign: 'center' }}>
      <AntEmpty
        image={image}
        description={description}
        style={{ marginBottom: 24 }}
      >
        {showButton && (
          <Button
            type="primary"
            icon={getButtonIcon()}
            onClick={onButtonClick}
          >
            {buttonText || getDefaultButtonText()}
          </Button>
        )}
      </AntEmpty>
    </div>
  );
};

export default Empty; 