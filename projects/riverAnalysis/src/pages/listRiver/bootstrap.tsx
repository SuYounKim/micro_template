import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { IntlProvider } from 'react-intl';
import { ConfigProvider } from 'antd';
import { loadLocale } from '@/locales';
import ListRiverApp from './App';
import store from './store';
import pkg from '../../../package.json';
import { suppressReactWarnings } from '@/utils/suppressWarnings';

// React 18 호환성 경고 억제
suppressReactWarnings();

// 메인 앱에서 전달받는 props (window 객체를 통해)
const props = (window as any).__MICRO_APP_PROPS__ || {
  title: "하천범람 시뮬레이션 - 하천 목록",
  env: "development",
  lang: "ko_KR"
};

const { message, antLocale, locale } = loadLocale(props.lang);

const container = document.getElementById('microapp-riverAnalysis-listRiver');
if (container) {
  const root = createRoot(container);
  root.render(
    <IntlProvider messages={message} locale={locale}>
      <ConfigProvider locale={antLocale} prefixCls={`${pkg.name}-listRiver`}>
        <Provider store={store()}>
          <div style={{ padding: '20px', height: '100%', minHeight: '500px' }}>
            <h2 style={{ marginBottom: '16px', color: '#1890ff' }}>{props.title}</h2>
            <ListRiverApp {...props} />
          </div>
        </Provider>
      </ConfigProvider>
    </IntlProvider>
  );
} 