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

  // 외부에서 전달되는 props 처리
  console.log('Mounting test1 app with props:', props);
  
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
    console.log('Unmounting test1 app');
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
      console.log('Mounting test1 in standalone mode');
      mount('root', {
        standalone: true,
        title: '테스트 앱 1',
        env: 'development',
        initialPage: 'map',
        cesiumView: null // standalone 모드에서는 null
      });
    }
  }
}

// 마이크로 앱으로 실행될 때 사용할 인터페이스
export { mount };
