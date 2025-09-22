import { Viewer } from '@cesiumgs/cesium-analytics';

// Cesium Viewer 인스턴스를 안전하게 가져오는 함수
export const getCesiumViewer = (props?: any): Viewer | null => {
  // 1. props에서 cesiumView 확인
  if (props?.cesiumView) {
    return props.cesiumView;
  }
  
  // 2. props에서 cesiumViewer 확인 (기존 호환성)
  if (props?.cesiumViewer) {
    return props.cesiumViewer;
  }
  
  // 3. window.cviewer 확인 (fallback)
  if ((window as any).cviewer) {
    return (window as any).cviewer;
  }
  
  return null;
};

// Cesium Viewer가 사용 가능한지 확인하는 함수
export const isCesiumViewerAvailable = (props?: any): boolean => {
  const viewer = getCesiumViewer(props);
  return viewer !== null && viewer !== undefined;
};

// 안전한 Cesium Viewer 작업을 위한 래퍼 함수들
export const safeCesiumOperation = async <T>(
  props: any,
  operation: (viewer: Viewer) => T | Promise<T>,
  fallback?: T
): Promise<T | null> => {
  const viewer = getCesiumViewer(props);
  
  if (!viewer) {
    console.warn('Cesium Viewer가 사용할 수 없습니다.');
    return fallback || null;
  }
  
  try {
    return await operation(viewer);
  } catch (error) {
    console.error('Cesium Viewer 작업 중 오류 발생:', error);
    return fallback || null;
  }
};

// 카메라 이동
export const flyTo = async (
  props: any,
  destination: any,
  options?: any
): Promise<boolean> => {
  return await safeCesiumOperation(
    props,
    (viewer) => {
      return viewer.camera.flyTo({
        destination,
        ...options
      });
    },
    false
  ) || false;
};

// 엔티티 추가
export const addEntity = (props: any, entity: any): boolean => {
  const viewer = getCesiumViewer(props);
  if (!viewer) return false;
  
  try {
    viewer.entities.add(entity);
    return true;
  } catch (error) {
    console.error('엔티티 추가 중 오류:', error);
    return false;
  }
};

// 엔티티 제거
export const removeEntity = (props: any, entity: any): boolean => {
  const viewer = getCesiumViewer(props);
  if (!viewer) return false;
  
  try {
    viewer.entities.remove(entity);
    return true;
  } catch (error) {
    console.error('엔티티 제거 중 오류:', error);
    return false;
  }
};

// 모든 엔티티 제거
export const removeAllEntities = (props: any): boolean => {
  const viewer = getCesiumViewer(props);
  if (!viewer) return false;
  
  try {
    viewer.entities.removeAll();
    return true;
  } catch (error) {
    console.error('모든 엔티티 제거 중 오류:', error);
    return false;
  }
};

// 모든 데이터 소스 제거
export const removeAllDataSources = (props: any): boolean => {
  const viewer = getCesiumViewer(props);
  if (!viewer) return false;
  
  try {
    viewer.dataSources.removeAll();
    return true;
  } catch (error) {
    console.error('모든 데이터 소스 제거 중 오류:', error);
    return false;
  }
};

// Viewer 정보 가져오기
export const getViewerInfo = (props: any) => {
  const viewer = getCesiumViewer(props);
  if (!viewer) return null;
  
  try {
    return {
      scene: {
        mode: viewer.scene.mode,
        globe: viewer.scene.globe.enableLighting,
        terrainProvider: viewer.scene.terrainProvider?.ready || false,
      },
      camera: {
        position: viewer.camera.position,
        heading: viewer.camera.heading,
        pitch: viewer.camera.pitch,
      },
      imageryLayers: viewer.imageryLayers.length,
      entities: viewer.entities.values.length,
    };
  } catch (error) {
    console.error('Viewer 정보 가져오기 중 오류:', error);
    return null;
  }
};
