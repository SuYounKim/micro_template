import {legacy_createStore as createStore} from 'redux'
import rootReducers from './reducers';
const  store=(preloadState?:any)=>{
    return createStore(rootReducers,preloadState)
}

export default store;