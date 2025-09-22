import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { IntlProvider } from 'react-intl';
import { ConfigProvider } from 'antd';
import { loadLocale } from '@/locales';
import DetailRiverApp from './App';
import store from './store';
import pkg from '../../../package.json';
import { suppressReactWarnings } from '@/utils/suppressWarnings';

// React 18 호환성 경고 억제
suppressReactWarnings();

// 메인 앱에서 전달받는 props (window 객체를 통해)
const props = (window as any).__MICRO_APP_PROPS__ || {
  title: "하천범람 시뮬레이션 - 하천 상세",
  env: "development",
  lang: "ko_KR"
};

// 베이스맵으로 props 전달 함수
const sendPropsToBasemap = (data: any) => {
  if (window.parent && window.parent !== window) {
    // 부모 창으로 메시지 전송
    window.parent.postMessage({
      type: 'MICRO_APP_PROPS_UPDATE',
      source: 'riverAnalysis-detailRiver',
      data: data
    }, '*');
  }
  
  // window 객체를 통해서도 전달 (로컬 개발 환경용)
  if ((window as any).__BASEMAP_PROPS_CALLBACK__) {
    (window as any).__BASEMAP_PROPS_CALLBACK__(data);
  }
};

// CesiumView 전달 함수
const sendCesiumViewToBasemap = (cesiumView: any) => {
  if (window.parent && window.parent !== window) {
    window.parent.postMessage({
      type: 'CESIUM_VIEW_UPDATE',
      source: 'riverAnalysis-detailRiver',
      cesiumView: cesiumView
    }, '*');
  }
  
  if ((window as any).__BASEMAP_CESIUM_CALLBACK__) {
    (window as any).__BASEMAP_CESIUM_CALLBACK__(cesiumView);
  }
};

// props에 콜백 함수 추가
const enhancedProps = {
  ...props,
  sendPropsToBasemap,
  sendCesiumViewToBasemap
};

const { message, antLocale, locale } = loadLocale(props.lang);

const container = document.getElementById('microapp-riverAnalysis-detailRiver');
if (container) {
  const root = createRoot(container);
  root.render(
    <IntlProvider messages={message} locale={locale}>
      <ConfigProvider locale={antLocale} prefixCls={`${pkg.name}-detailRiver`}>
        <Provider store={store()}>
          <div style={{ padding: '20px', height: '100%', minHeight: '500px' }}>
            <h2 style={{ marginBottom: '16px', color: '#1890ff' }}>{props.title}</h2>
            <DetailRiverApp {...enhancedProps} />
          </div>
        </Provider>
      </ConfigProvider>
    </IntlProvider>
  );
} 