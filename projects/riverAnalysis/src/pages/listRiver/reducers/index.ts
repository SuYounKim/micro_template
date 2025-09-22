//more detail here:https://redux.js.org/tutorials/essentials/part-1-overview-concepts#reducers
import { combineReducers } from 'redux'
import { CHANGE_AGE } from '../actions'
const initState = {
    demo: String,
    txt: String,
    age: 1,
    time: Date,
    childComponentState:{
        pagination:{},
        age:2,
    }
}
const global = (state: any, action: any) => {
    if (typeof state === 'undefined') {
        return initState
    }
    switch (action.type) {
        case CHANGE_AGE:
            return { ...state,childComponentState:{...state.childComponentState,age:action.age}}
    }
}
const rootReducers = combineReducers({
    global
})

export default rootReducers;