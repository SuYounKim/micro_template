import { Viewer } from "@cesiumgs/cesium-analytics";


declare  global{
    interface Window{
        cviewer:Viewer
        __POWERED_BY_QIANKUN__?: boolean
        __MICRO_APP_ENVIRONMENT__?: boolean
    }

}

export {}



