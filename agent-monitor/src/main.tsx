import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import './index.css'
import './styles/global.css'
import App from './App.tsx'

// 开发环境下启动 MSW
if (import.meta.env.DEV) {
  import('./mocks/browser').then(({ worker }) => {
    worker.start().then(() => {
      console.log('MSW started successfully');
    }).catch((error) => {
      console.error('MSW failed to start:', error);
    });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#1890ff',
          borderRadius: 6,
        },
      }}
    >
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ConfigProvider>
  </StrictMode>,
)
