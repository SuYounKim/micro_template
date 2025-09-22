import { createStore } from 'redux';

// About 페이지 상태 타입 정의
export interface AboutState {
  // 필요에 따라 상태 추가
}

// 초기 상태
const initialState: AboutState = {};

// 더미 리듀서 (실제로는 상태가 필요 없을 수 있음)
const aboutReducer = (state = initialState, action: any): AboutState => {
  return state;
};

// 스토어 생성 함수
const createAboutStore = () => {
  return createStore(aboutReducer);
};

export default createAboutStore;
