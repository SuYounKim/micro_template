import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

// root 인스턴스를 저장할 Map
const rootMap = new Map<string, any>();

// 마이크로 앱 마운트 함수
function mount(containerId: string, props: any) {
  const container = document.getElementById(containerId);
  if (!container) {
    throw new Error(`Container #${containerId} not found`);
  }

  // 외부 베이스맵에서 전달되는 cesiumView를 받아와서 전역 객체에 할당
  if (props.cesiumView) {
    window.cviewer = props.cesiumView;
    console.log('Cesium Viewer가 성공적으로 할당되었습니다.');
  } else if (props.cesiumViewer) {
    // 기존 cesiumViewer도 지원
    window.cviewer = props.cesiumViewer;
    console.log('Cesium Viewer가 성공적으로 할당되었습니다.');
  } else {
    console.warn('props에 cesiumView 또는 cesiumViewer가 없습니다. 베이스맵 기능이 제한될 수 있습니다.');
  }

  console.log('Mounting riverAnalysis app with props:', props);
  
  // 기존 root가 있으면 재사용, 없으면 새로 생성
  let root = rootMap.get(containerId);
  if (!root) {
    root = createRoot(container);
    rootMap.set(containerId, root);
  }
  
  // 실제 렌더링 수행
  root.render(
    <React.StrictMode>
      <App {...props} />
    </React.StrictMode>
  );

  // 언마운트 함수 반환
  return () => {
    console.log('Unmounting riverAnalysis app');
    // 언마운트 시 window.cviewer 정리
    if (window.cviewer) {
      // 이 마이크로 앱에서 추가한 엔티티들 정리
      window.cviewer.entities.removeAll();
      window.cviewer.dataSources.removeAll();
      // window.cviewer 참조 제거
      window.cviewer = undefined;
    }
    root.unmount();
    rootMap.delete(containerId);
  };
}

// 개발 환경에서 standalone 모드로 실행될 때
if (process.env.NODE_ENV === 'development') {
  // remoteEntry.js 요청이거나 다른 앱에서 불러올 때는 실행하지 않음
  const isRemoteEntry = window.location.pathname.includes('remoteEntry.js');
  const isLoadedAsRemote = !!document.querySelector('script[src*="remoteEntry.js"]');
  
  if (!isRemoteEntry && !isLoadedAsRemote) {
    const devRoot = document.getElementById('root');
    if (devRoot) {
      console.log('Mounting riverAnalysis in standalone mode');
      mount('root', {
        standalone: true,
        title: '하천범람 시뮬레이션',
        env: 'development',
        lang: 'ko_KR',
        initialPage: 'list'
      });
    }
  }
}

// window 타입 확장
declare global {
  interface Window {
    cviewer: any;
  }
}

// 마이크로 앱으로 실행될 때 사용할 인터페이스
export { mount };