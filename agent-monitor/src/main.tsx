import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import './index.css'
import './styles/global.css'
import App from './App.tsx'

function renderApp() {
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
    </StrictMode>
  )
}

if (import.meta.env.DEV) {
  import('./mocks/browser').then(({ worker }) => {
    worker.start().then(() => {
      console.log('MSW started successfully');
      renderApp();
    }).catch((error) => {
      console.error('MSW failed to start:', error);
    });
  });
} else {
  renderApp();
}
