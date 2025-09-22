let tempAppConfig;

// if (process.env.appConfigGbn === "lx-portal") {
//     tempAppConfig = {
//         wfsUrl: '/geosvr/geoserver/wfs',
//         interfaceApi: process.env.appConfigMode === "dev" ? "http://10.1.47.161:8000" : "http://10.1.47.61:8000",
//         lxdt_shareUrl: './share-files',
//         lxdt_3dtilesUrl : './tile8091/static/tiles/Resouce',
//         geojsonToShpUrl: "/dt_nas/LXDT_SHARE/Rhino/river/",
//         dataApiUrl8765:  'http://10.1.48.150:8887', 
//         koreaTerrain: '/astsvr/korea/',
//         lod1: './tile8091/static/tiles/lod10729/tileset.json',
//         csvTemplate: './tomcatfile/wordTemplate/data-template-001.csv',
//         flightUrl1: './wastomcat/uav-model', 
//         //riverDemUrl: 'http://10.1.47.123:8190',
//         riverDemUrl:'http://lxpf-svc3d-back-anlserver:8090',
//     };
// } else if (process.env.appConfigGbn === "op-portal"){
//     // localhost 이거나 lxdevpf 이면 개발환경, 그 외에는 모두 운영 (lxpf, dtsp 등의 도메인)
//     let isDev = (window.location.host.includes('localhost') || window.location.host.includes('10.10.20.160') || window.location.host.includes('106.245.249.226:16010'));
//     if (process.env.appConfigMode == 'prod') {
//         isDev = false;
//     }
//     tempAppConfig = {
//         wfsUrl: 'http://106.245.249.226:8180/geoserver/wfs',
//         interfaceApi: isDev ? "http://10.10.20.163:8000" : "http://10.10.20.173:8000",
//         lxdt_shareUrl: './share-files',
//         lxdt_3dtilesUrl : './tile8091/static/tiles/Resouce',
//         geojsonToShpUrl: "/dt_nas/LXDT_SHARE/Rhino/river/",
//         dataApiUrl8765: "http://10.10.20.163:8000/dt-api-gateway",
//         koreaTerrain: '/astsvr/korea/',
//         lod1: './tile8091/static/tiles/lod10729/tileset.json',
//         csvTemplate: './tomcatfile/wordTemplate/data-template-001.csv',
//         flightUrl1: './wastomcat/uav-model', 
//         riverDemUrl: 'http://10.10.20.51:8090',
//     };

// }else {
//     tempAppConfig = {
//         wfsUrl: 'http://106.245.249.226:8180/geoserver/wfs',
//         interfaceApi: "http://106.245.249.226:28686",
//         lxdt_shareUrl: 'http://106.245.249.226:8087/share-files',
//         lxdt_3dtilesUrl: 'http://106.245.249.226:8091/static/tiles/Resouce',
//         geojsonToShpUrl: "E:/LXDT_SHARE/Rhino/river/",
//         dataApiUrl8765: "http://106.245.249.226:8765",
//         koreaTerrain: 'http://106.245.249.226:8002/korea/',
//         lod1: 'http://106.245.249.226:8091/static/tiles/lod10729/tileset.json',
//         csvTemplate: 'http://106.245.249.226:8087/tomcatfile/wordTemplate/data-template-001.csv',
//         flightUrl1: 'http://106.245.249.226:8686/uav-model',
//         riverDemUrl: 'http://106.245.249.226:8190',
//     };
// } 

    tempAppConfig = {
        wfsUrl: 'http://106.245.249.226:8180/geoserver/wfs',
        // interfaceApi: "http://106.245.249.226:28686",
        interfaceApi:  "http://10.10.20.163:8000",
        lxdt_shareUrl: 'http://106.245.249.226:8087/share-files',
        lxdt_3dtilesUrl: 'http://106.245.249.226:8091/static/tiles/Resouce',
        geojsonToShpUrl: "E:/LXDT_SHARE/Rhino/river/",
        dataApiUrl8765: "http://106.245.249.226:8765",
        koreaTerrain: 'http://106.245.249.226:8002/korea/',
        lod1: 'http://106.245.249.226:8091/static/tiles/lod10729/tileset.json',
        csvTemplate: 'http://106.245.249.226:8087/tomcatfile/wordTemplate/data-template-001.csv',
        flightUrl1: 'http://106.245.249.226:8686/uav-model',
        riverDemUrl: 'http://106.245.249.226:8190',
    };

export const AppConfig = tempAppConfig;
