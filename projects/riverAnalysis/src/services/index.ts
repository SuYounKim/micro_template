import request from "@/utils/request";
import { stringify } from 'qs';
import { AppConfig } from "@/static/config";
import axios from 'axios';
import { message } from "antd";

console.log('request 유틸리티 import 확인:', request);
console.log('request.get 함수 확인:', typeof request.get);


const serverURL = 'https://api.hrfco.go.kr';
/**
 * get request with no params
 */
export async function get() {
  return request("/api/xxxx");
}

/**
 * get request with params
 * @param param
 * @returns
 */
export async function getById(param: any) {
  return request(`/api/xxx?${stringify(param)}`);
}

/**
 * post request
 */
export async function post(param: any) {
  return request.post(`/api/xxx`, {
    data: param,
  });
}


export async function uploadShpZip(data: any) {
  return request.post('/server/other/fileInfo/readSHP', {
    data: data,
  });
}

export async function querySpatial(data: any, maxFeatures?: number) {
  let polygon = '948681.3809360584 1769081.692877511, 950217.7107740096 1769115.903608872, 950149.2852226897 1767181.3121036177, 948263.6324308205 1767554.1907425793, 948681.3809360584 1769081.692877511'
  let params = `request=GetFeature&typeNames=lx:riverboundary&cql_filter=INTERSECTS(the_geom,POLYGON((${data})))&service=WFS&outputFormat=application/json&SRSName=EPSG:4326&version=1.0.0`
  if (maxFeatures) {
    params += `&maxFeatures=${maxFeatures}`
  }
  return request(`${AppConfig.wfsUrl}?${params}`)
}


   const accessToken = 'eyJhbGciOiJIUzI1NiJ9.eyJ1c2VySWRlbiI6ImRldm9ucG9vbTQiLCJ1c2VyVHlwZSI6IkFETUlOIiwiTG9jZ292Q2QiOiJMWCIsIkxvY2dvdkRldGFpbENkIjoiTFhQRiIsImlhdCI6MTc1NDk4NjgxNSwiZXhwIjoxNzU0OTg3NDE1fQ.mRGS3zBTGlNr4gfGMioj_smmVJiX7YmrNf6McqMkWIs'
   const refreshToken = 'eyJhbGciOiJIUzI1NiJ9.eyJ1c2VySWRlbiI6ImRldm9ucG9vbTQiLCJpYXQiOjE3NTQ5ODY4MTUsImV4cCI6MTc1NTA3MzIxNX0.RILfdMEyKP5JmEnaybguB2RPncuNnLxfWmLbpJGXv2M'

/**********************************************************************/

export async function getListData(data: any) {
  try {
    let userInfo = JSON.parse(sessionStorage.getItem('userInfo') || '{}');
    let token = sessionStorage.getItem('token');
    
    // 개발 환경에서 테스트용 임시 사용자 정보 설정
    if (!userInfo || Object.keys(userInfo).length === 0) {
      userInfo = { account: 'devonpoom4', userId: 'devonpoom4' };
      console.log('임시 사용자 정보 설정:', userInfo);
    }
    
    // webpack 프록시를 통해 호출하기 위해 상대 경로 사용
    const apiUrl = `/lxpf-svc3d-front-3dmapapp/dtapi/rhino-flood/list/${data.pageNum}/${data.pageSize}`;
    const queryParams = `simulNm=${encodeURIComponent(data.name || '')}&userId=${encodeURIComponent(data.userId || '')}`;
    const fullUrl = `${apiUrl}?${queryParams}`;

    console.log('API 요청 정보:', {
      url: fullUrl,
      userInfo: userInfo.account,
      hasToken: !!token,
      hasAccessToken: !!accessToken,
      hasRefreshToken: !!refreshToken,
      requestData: data
    });

    // fetch API를 사용한 직접 호출
    try {
      console.log('fetch API로 직접 호출 시도:', fullUrl);
      
      const fetchResponse = await fetch(fullUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'token': token || '',
          'account': userInfo.account || '',
          'accessToken': accessToken || '',
          'refreshToken': refreshToken || '',
        },
        credentials: 'include'
      });
      
      console.log('fetch 응답 상태:', fetchResponse.status);
      console.log('fetch 응답 헤더:', fetchResponse.headers);
      
      if (fetchResponse.ok) {
        const fetchData = await fetchResponse.json();
        console.log('fetch 응답 데이터:', fetchData);
        return {
          code: 200,
          data: fetchData,
          message: 'Success'
        };
      } else {
        console.log('fetch 응답 실패:', fetchResponse.status, fetchResponse.statusText);
        throw new Error(`HTTP ${fetchResponse.status}: ${fetchResponse.statusText}`);
      }
    } catch (fetchError) {
      console.log('fetch API 호출 실패:', fetchError);
      
      // httpForward를 통한 백업 호출
      try {
        console.log('httpForward API 호출 시도');
        const httpForwardResponse = await fetch('/server/api/httpForward/lx_uav_api', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'token': token || '',
            'account': userInfo.account || '',
            'accessToken': accessToken || '',
            'refreshToken': refreshToken || '',
          },
          body: JSON.stringify({
            url: `${AppConfig.interfaceApi}${fullUrl}`,
            userAccount : userInfo.account || '',
            userId : userInfo.account || '',
          }),
          credentials: 'include'
        });

        console.log('httpForward 응답 상태:', httpForwardResponse.status);
        
        if (httpForwardResponse.ok) {
          const httpForwardData = await httpForwardResponse.json();
          console.log('httpForward 응답 데이터:', httpForwardData);
          
          if (httpForwardData.code === 200) {
            return httpForwardData;
          } else {
            throw new Error(httpForwardData.message || '서버 응답 형식이 올바르지 않습니다.');
          }
        } else {
          throw new Error(`HTTP ${httpForwardResponse.status}: ${httpForwardResponse.statusText}`);
        }
      } catch (httpForwardError) {
        console.error('httpForward 호출도 실패:', httpForwardError);
        throw new Error('모든 API 호출 방법이 실패했습니다.');
      }
    }

  } catch (error) {
    console.error('getListData 호출 실패:', error);
    console.error('에러 상세 정보:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    message.error(`데이터를 불러오는데 실패했습니다: ${error.message}`);
    throw error;
  }
}

export async function getListdetail(simulId:string) {
  try {
    let userInfo = JSON.parse(sessionStorage.getItem('userInfo') || '{}');
    
    // 개발 환경에서 테스트용 임시 사용자 정보 설정
    if (!userInfo || Object.keys(userInfo).length === 0) {
      userInfo = { account: 'devonpoom4', userId: 'devonpoom4' };
    }
    
    const response = await fetch('/server/api/httpForward/lx_uav_api', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'account': userInfo.account || '',
        'accessToken': accessToken || '',
        'refreshToken': refreshToken || '',
      },
      body: JSON.stringify({
        url: `${AppConfig.interfaceApi}/lxpf-svc3d-front-3dmapapp/dtapi/rhino-flood/${simulId}`,
        body: {},
      }),
      credentials: 'include'
    });
    
    if (response.ok) {
      return await response.json();
    } else {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  } catch (error) {
    console.error('getListdetail 호출 실패:', error);
    throw error;
  }
}
// export async function deleteData(data:any) {
//   return request.post('/server/api/httpForward/lx_uav_api_delete', {
//     data: {
//       url:`${AppConfig.interfaceApi}/dtapi/rhino-flood`,
//       body: data,
//     }
//   });
// }
export async function deleteData(data:any) {
  return request.delete('/dtapi/rhino-flood', {
    data: data
  });
}
export async function queryAgingBuildings(param:any) {
  return request.post(`/lxApi/services/disaster/spanuat/building`, {
    data: param,
  });
}
// 범람 피해 건물 정보 조회 (Lod1건물 높이 정보 사용)
export async function getLod1Height({ nfId }) {
  return request.post(`/server/api/httpForward/lx_uav_api`, {
    data: {
      url:
          AppConfig.dataApiUrl8765 +
          `/services/cm/objects/pnu/lod1/${nfId}`,
    },
  });
}
// 하천범람 시뮬레이션 신규 생성 분석
export async function addflood(data:any) {
  return request.post('/dtapi/rhino-flood', {
    data: data
  });
}

//관측소 조회 OpenAPI (한강 홍수 통제소 - 유량)
export async function getObservatoryStandard<T>(): Promise<T> {
  const response = await axios.get<T>(
    `${serverURL}/52832662-D130-4239-9C5F-730AD3BE6BC6/waterlevel/info.json`,
  );
  return response.data;
}

export async function getObservatoryPortal(): Promise<any> {
   const baseUrl = `${serverURL}/52832662-D130-4239-9C5F-730AD3BE6BC6/waterlevel/info.json`
  const logIngestUrl = './open-api';

  const requestData = {
    urltype: 'REAL',
    method: 'GET',
    header: { 'Content-Type': 'application/json' },
    body: '',
    url: baseUrl,
  };

  try {
    const response = await axios.post(logIngestUrl, requestData);
    return response.data;
  } catch (error) {
    message.warning('getObservatoryPortal error');
    throw error;
  }
}

// 빌드 옵션 구분에 따라서 호출 함수 구분
export async function getObservatory<T>(): Promise<T> {
  if (process.env.appConfigGbn === 'lx-portal') {
    return getObservatoryPortal();
  } else {
    return getObservatoryStandard<T>();
  }
}



//관측소 조회 OpenAPI (한강 홍수 통제소 - 강수량)
export async function getRainfallObservatoryStandard<T>(): Promise<T> {
  const response = await axios.get<T>(
    `${serverURL}/52832662-D130-4239-9C5F-730AD3BE6BC6/rainfall/info.json`
  );
  return response.data;
}

export async function getRainfallObservatoryPortal(): Promise<any> {
  const baseUrl = `${serverURL}/52832662-D130-4239-9C5F-730AD3BE6BC6/rainfall/info.json`;
  const logIngestUrl = './open-api';

  const requestData = {
    urltype: 'REAL',
    method: 'GET',
    header: { 'Content-Type': 'application/json' },
    body: '',
    url: baseUrl,
  };

  try {
    const response = await axios.post(logIngestUrl, requestData);
    return response.data;
  } catch (error) {
    message.warning('getRainfallObservatoryPortal error');
    throw error;
  }
}

// 빌드 옵션 구분에 따라서 호출 함수 구분
export async function getRainfallObservatory<T>(): Promise<T> {
  if (process.env.appConfigGbn === 'lx-portal') {
    return getRainfallObservatoryPortal();
  } else {
    return getRainfallObservatoryStandard<T>();
  }
}


//강수량 조회 OpenAPI
export async function getObsRainfallStandard<T>(data: any): Promise<T> {
  const response = await axios.get<T>(
    `${serverURL}/385110C1-D3DD-4BA9-A529-CFDDBB331075/rainfall/list/1H/${data.obscd}/${data.startdate}/${data.enddate}${data.type}`,
  );
  return response.data;
}

export async function getObsRainfallPortal(data: any): Promise<any> {
  const baseUrl = `${serverURL}/385110C1-D3DD-4BA9-A529-CFDDBB331075/rainfall/list/1H/${data.obscd}/${data.startdate}/${data.enddate}${data.type}`
  const logIngestUrl = './open-api';

  const requestData = {
    urltype: 'REAL',
    method: 'GET',
    header: { 'Content-Type': 'application/json' },
    body: '',
    url: baseUrl,
  };

  try {
    const response = await axios.post(logIngestUrl, requestData);
    return response.data;
  } catch (error) {
    message.warning('getObsRainfallPortal error');
    throw error;
  }
}

// 빌드 옵션 구분에 따라서 호출 함수 구분
export async function getObsRainfall<T>(data: { obscd: any; startdate: string; enddate: string; type: string; }): Promise<T> {
  if (process.env.appConfigGbn === 'lx-portal') {
    return getObsRainfallPortal(data);
  } else {
    return getObsRainfallStandard<T>(data);
  }
}

//유량 조회 OpenAPI
export async function getObsFlowwaterStandard<T>(data: any): Promise<T> {
  const response = await axios.get<T>(
   `${serverURL}/385110C1-D3DD-4BA9-A529-CFDDBB331075/waterlevel/list/1H/${data.obscd}/${data.startdate}/${data.enddate}${data.type}`,
  );
  return response.data;
}

export async function getObsFlowwaterPortal(data: any): Promise<any> {
 const baseUrl = `${serverURL}/385110C1-D3DD-4BA9-A529-CFDDBB331075/waterlevel/list/1H/${data.obscd}/${data.startdate}/${data.enddate}${data.type}`
  const logIngestUrl = './open-api';

  const requestData = {
    urltype: 'REAL',
    method: 'GET',
    header: { 'Content-Type': 'application/json' },
    body: '',
    url: baseUrl,
  };

  try {
    const response = await axios.post(logIngestUrl, requestData);
    return response.data;
  } catch (error) {
    message.warning('getObsFlowwaterPortal error');
    throw error;
  }
}

// 빌드 옵션 구분에 따라서 호출 함수 구분
export async function getObsFlowwater<T>(data: { obscd: any; startdate: string; enddate: string; type: string; }): Promise<T> {
  if (process.env.appConfigGbn === 'lx-portal') {
    return getObsFlowwaterPortal(data);
  } else {
    return getObsFlowwaterStandard<T>(data);
  }
}

export async function uploadCsv(param:any) {
  return request.post(`/dtapi/rhino-flood/upload`, {
    data: param,
  });
}
export async function uploadShp(param:any) {
  return request.post(`/dtapi/rhino-flood/upload/shape`, {
    data: param,
  });
}
export async function uploadImg(param:any) {
  return request.post(`/dtapi/rhino-flood/upload`, {
    data: param,
  });
}
export async function reportDown(param:any) {
  return request.post(`/dtapi/file/document/upload`, {
    data: param,
  });
}
export async function geojsonToShp(param:any) {
  return request.post(`/dtapi/rhino-flood/geojson/cvrt/shape`, {
    data: param,
  });
}
// export async function getGeojsonFile(param:any) {
//   return request.post(`/dtapi/rhino-flood/geojson/cvrt/shape`, {
//     data: param,
//   });
// }

export async function getPositionPUN({ lng, lat }: any) {
  return request.post('/server/api/httpForward/lx_uav_api', {
    data: {
      url:
      AppConfig.dataApiUrl8765 +
        `/services/lxpf/address/coord?serviceKey=tmiKPqf1niMu5rq1VcG49XKIYmhwDJEh&lat=${lat}&lng=${lng}`,
    },
  });
}

export async function getGeojson(url:string) {
  return request(url);
}

export async function reqEditDem(data: any) {
  return request.post('/server/api/httpForward/lx_uav_api_post', {
    data: {
      url: `${AppConfig.riverDemUrl}/dem`,
      body: data,
    },
  });
}
