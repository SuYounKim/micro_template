import { createStore, combineReducers } from 'redux';
import homeReducer from './reducers';

// 루트 상태 타입 정의
export interface RootState {
  count: number;
}

// 스토어 생성 함수
const createHomeStore = () => {
  return createStore(
    combineReducers({
      count: homeReducer
    })
  );
};

export default createHomeStore;
