import React, { useState } from 'react';
import { ConfigProvider, Tabs } from 'antd';
import { IntlProvider } from 'react-intl';
import { Provider } from 'react-redux';
import { loadLocale } from '@/locales';
import pkg from '../package.json';

// 기존 페이지 컴포넌트들 직접 import
import ListRiverApp from '@/pages/listRiver/App';
import IndexPageApp from '@/pages/indexPage/App';
import AddRiverApp from '@/pages/addRiver/App';
import DetailRiverApp from '@/pages/detailRiver/App';

// 각 페이지의 store 가져오기
import listRiverStore from '@/pages/listRiver/store';
import indexStore from '@/pages/indexPage/store';
import addRiverStore from '@/pages/addRiver/store';
import detailRiverStore from '@/pages/detailRiver/store';

interface AppProps {
  title?: string;
  env?: string;
  lang?: string;
  initialPage?: string;
  standalone?: boolean;
  container?: string;
  onClose?: () => void;
  cesiumView?: any;
  cesiumViewer?: any;
}

const App: React.FC<AppProps> = ({ 
  title = '하천범람 시뮬레이션', 
  env = 'development',
  lang = 'ko_KR',
  initialPage = 'list',
  standalone = true,
  onClose,
  container,
  ...otherProps 
}) => {
  const [activeTab, setActiveTab] = useState(initialPage);
  const { message, antLocale, locale } = loadLocale(lang);

  // 각 탭별 store 매핑
  const getStoreForTab = (tabKey: string) => {
    switch (tabKey) {
      case 'list': return listRiverStore();
      case 'index': return indexStore();
      case 'add': return addRiverStore();
      case 'detail': return detailRiverStore();
      default: return listRiverStore();
    }
  };

  // 페이지 전환 콜백
  const handlePageChange = {
    isAddCallback: (isAdd: boolean) => {
      setActiveTab(isAdd ? 'add' : 'list');
    },
    isDetailCallback: (isDetail: boolean, data?: any) => {
      setActiveTab(isDetail ? 'detail' : 'list');
    }
  };

  // 탭 아이템 설정
  const tabItems = [
    {
      key: 'list',
      label: '하천 목록',
      children: (
        <div id="microapp-riverAnalysis-listRiver">
          <Provider store={getStoreForTab('list')}>
            <ListRiverApp 
              isAddCallback={handlePageChange.isAddCallback}
              isDetailCallback={handlePageChange.isDetailCallback}
            />
          </Provider>
        </div>
      )
    },
    {
      key: 'index',
      label: '메인 대시보드',
      children: (
        <div id="microapp-riverAnalysis-indexPage">
          <Provider store={getStoreForTab('index')}>
            <IndexPageApp />
          </Provider>
        </div>
      )
    },
    {
      key: 'add',
      label: '하천 추가',
      children: (
        <div id="microapp-riverAnalysis-addRiver">
          <Provider store={getStoreForTab('add')}>
            <AddRiverApp />
          </Provider>
        </div>
      )
    },
    {
      key: 'detail',
      label: '하천 상세',
      children: (
        <div id="microapp-riverAnalysis-detailRiver">
          <Provider store={getStoreForTab('detail')}>
            <DetailRiverApp />
          </Provider>
        </div>
      )
    }
  ];

  // 컨테이너 모드일 때는 부모 앱의 스타일을 따르도록 수정
  const containerStyle = !standalone ? {
    padding: '0',
    height: '100%',
    minHeight: 'auto',
    backgroundColor: 'transparent'
  } : {
    padding: '20px',
    height: '100%',
    minHeight: '500px',
    backgroundColor: '#f5f5f5'
  };

  return (
    <IntlProvider messages={message} locale={locale}>
      <ConfigProvider locale={antLocale} prefixCls={`${pkg.name}`}>
        <div style={containerStyle}>
          <div style={{ marginBottom: '16px' }}>
            <h1 style={{ margin: 0, color: '#1890ff' }}>{title}</h1>
            {standalone && <p style={{ margin: '4px 0', color: '#666' }}>환경: {env}</p>}
          </div>
          
          <div style={{ 
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            minHeight: '400px'
          }}>
            <Tabs
              activeKey={activeTab}
              onChange={setActiveTab}
              items={tabItems}
              size="large"
              style={{ padding: '16px' }}
            />
          </div>
        </div>
      </ConfigProvider>
    </IntlProvider>
  );
};

export default App;