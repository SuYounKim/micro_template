import React, { useState } from 'react';
import { ConfigProvider, Tabs } from 'antd';
import { Provider } from 'react-redux';
import pkg from '../package.json';

// 페이지 컴포넌트들 import
import HomeApp from '@/pages/home/App';
import AboutApp from '@/pages/about/App';
import MapApp from '@/pages/map/App';

// 각 페이지의 store 가져오기
import homeStore from '@/pages/home/store';
import aboutStore from '@/pages/about/store';
import mapStore from '@/pages/map/store';

interface AppProps {
  title?: string;
  env?: string;
  initialPage?: string;
  standalone?: boolean;
  container?: string;
  onClose?: () => void;
  cesiumView?: any; // 베이스맵에서 전달받는 Cesium Viewer
  // 추가 props는 여기에 정의
}

const App: React.FC<AppProps> = ({ 
  title = 'Module Federation 마이크로 앱 템플릿', 
  env = 'development',
  initialPage = 'map', // 기본 페이지를 map으로 변경
  standalone = true,
  onClose,
  container,
  cesiumView,
  ...otherProps 
}) => {
  const [activeTab, setActiveTab] = useState(initialPage);

  // 각 탭별 store 매핑
  const getStoreForTab = (tabKey: string) => {
    switch (tabKey) {
      case 'home': return homeStore();
      case 'about': return aboutStore();
      case 'map': return mapStore();
      default: return mapStore();
    }
  };

  // 페이지 전환 콜백들
  const handlePageChange = {
    // 필요에 따라 페이지 전환 로직 추가
    navigateToPage: (pageKey: string) => {
      setActiveTab(pageKey);
    }
  };

  // 탭 아이템 설정
  const tabItems = [
    {
      key: 'map',
      label: '지도 테스트',
      children: (
        <div id="microapp-test1-map">
          <Provider store={getStoreForTab('map')}>
            <MapApp cesiumView={cesiumView} />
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
    <ConfigProvider prefixCls={`${pkg.name}`}>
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
  );
};

export default App;
