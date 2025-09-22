import { INCREMENT, DECREMENT } from '../actions';

// 상태 타입 정의
export interface HomeState {
  count: number;
}

// 초기 상태
const initialState: HomeState = {
  count: 0
};

// 리듀서
const homeReducer = (state = initialState, action: any): HomeState => {
  switch (action.type) {
    case INCREMENT:
      return {
        ...state,
        count: state.count + 1
      };
    case DECREMENT:
      return {
        ...state,
        count: state.count - 1
      };
    default:
      return state;
  }
};

export default homeReducer;
