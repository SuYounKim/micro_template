import { createStore } from 'redux';

// Map 페이지 상태 타입 정의
export interface MapState {
  // 필요에 따라 상태 추가
}

// 초기 상태
const initialState: MapState = {};

// 더미 리듀서 (실제로는 상태가 필요 없을 수 있음)
const mapReducer = (state = initialState, action: any): MapState => {
  return state;
};

// 스토어 생성 함수
const createMapStore = () => {
  return createStore(mapReducer);
};

export default createMapStore;
