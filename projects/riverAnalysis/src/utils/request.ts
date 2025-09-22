import { extend, RequestOptionsInit, RequestInterceptor } from 'umi-request';

import { notification } from 'antd';
const codeMessage: { [status: number]: string } = {
  /* 200: '서버에서 요청으로 복귀 성공한 데이터',
  201: '데이터의 새로운 생성 혹은 수정 성공',
  202: '1개의  요청이 백엔드에서 라인업중임 （비동기오더）',
  204: '데이터 삭제 성공',
  400: '발송한 요청에 오류가 있음, 서버에서 새로운 데이터 생성 혹은 수정 조작이 없음',
  401: '사용자 권한 없음（토큰,사용자아이디,비밀번호 오류）',
  403: '사용자가 권한을 받았으나 방문 불가',
  404: '발송한 요청에 대응하는 내용이 존재하지 않는 기록임, 서버에서 진행한 조작이 없음',
  406: '요청한 포맷을 받을수 없음',
  410: '요청한 소스가 영구적으로 삭제됨, 재획득 불가',
  422: '하나의 대상을 생성시 하나의 검증 오류가 발생함',
  500: '서버 오류 발생, 서버 검증 필요',
  502: '게이트 웨이 오류',
  503: '서버 사용불가, 서버가 일시적으로 과로딩 상태거나 유지중임',
  504: '게이트 웨이 시간초과',*/
  200: ' The server successfully returned the requested data.',
  201: 'New or modified data successfully',
  202: 'A request has entered the background queue (asynchronous task)',
  204: 'Data deleted successfully',
  400: 'An error occurred in the request. The server did not create or modify data. ',
  401: 'User has no permissions (wrong token, username, password).',
  403: 'The user is authorized, but access is forbidden.  ',
  404: 'The request was made for a nonexistent record, no action was taken by the server.',
  406: 'Requested format not available. ',
  410: 'The requested resource is permanently deleted and will not be retrieved.',
  422: 'A validation error occurred while creating an object. ',
  500: 'Server error, please check server. ',
  502: 'Gateway error.',
  503: 'Service unavailable, server temporarily overloaded or maintained.',
  504: 'Gateway timed out.',
};

const errorHandler = (error: { response: Response }): Response => {
  console.log('Error Handler 호출됨:', error);
  console.log('Error Handler - response:', error.response);
  console.log('Error Handler - error type:', typeof error);
  console.log('Error Handler - error keys:', Object.keys(error));
  
  const { response } = error;
  if (response && response.status && response) {
    console.log('Error Handler - HTTP 에러:', response.status, response.statusText);
    /*if(response.status===401){
      userManager.signinRedirect();
    }*/
    const errorText = codeMessage[response.status] || response.statusText;
    const { status, url } = response;

    notification.error({
      message: `request error ${status}: ${url}`,
      description: errorText,
    });
  } else if (!response) {
    console.log('Error Handler - 네트워크 에러 (response 없음)');
    notification.error({
      description:
        "An exception has occurred in your network. You can't connect to the server",
      message: 'Network exception',
    });
  }
  return response;
};

const request = extend({
  errorHandler,
  credentials: 'include',
});

// 응답 인터셉터 추가
const responseInterceptor = (response: Response) => {
  console.log('Response Interceptor - Status:', response.status);
  console.log('Response Interceptor - URL:', response.url);
  console.log('Response Interceptor - Headers:', response.headers);
  return response;
};

const authorizationRequestInter: RequestInterceptor = (
  url: string,
  options: RequestOptionsInit,
) => { 
  console.log('Request Interceptor - URL:', url);
  console.log('Request Interceptor - Method:', options.method);
  console.log('Request Interceptor - Options:', options);
  
  let userInfo: any = JSON.parse(sessionStorage.getItem('userInfo') || '{}');
  let token = sessionStorage.getItem('token');
  
  // 개발 환경에서 테스트용 임시 사용자 정보 설정
  if (!userInfo || Object.keys(userInfo).length === 0) {
    userInfo = { account: 'devonpoom4', userId: 'devonpoom4' };
    console.log('Request Interceptor - 임시 사용자 정보 설정:', userInfo);
  }
  
  if (!token) {
    token = 'dev-token-12345';
    console.log('Request Interceptor - 임시 토큰 설정:', token);
  }
  
  console.log('Request Interceptor - UserInfo:', userInfo);
  console.log('Request Interceptor - Token:', !!token);
  
  if (userInfo) {
    if (options.method === 'post') {
      Object.assign(options.data, { userId: userInfo.account });
      Object.assign(options.data, { userAccount: userInfo.account });
    }
    if (options.method === 'get') {
    }
  }

  if (url.startsWith('/fmeserver')) {
    options.headers['Authorization'] =
      'fmetoken token=52786d92ce4cc93a89a14048764782a2603ddb3b';
  }

  if (process.env.appConfigGbn === "lx-portal" || process.env.appConfigGbn === "op-portal") {
    if (url.startsWith('/')) {
      url = '.'+ url;
      // console.log('develop_was request url', url);
    }
  }

  // httpForward 인 경우, 세부 url 전달
  if (url.includes('/api/httpForward/')) {
    const parsingUrl = new URL(options.data.url);
    options.headers['httpForward'] = parsingUrl.pathname;
  }

  if (
    userInfo &&
    token &&
    (url.startsWith('/serverdata') || url.startsWith('/server'))
  ) {
    options.headers['token'] = token;
    options.headers['account'] = userInfo ? userInfo.account : null;
  }
  
  // dtapi 경로에 대해서도 토큰과 계정 정보 추가
  if (userInfo && token && url.startsWith('/dtapi')) {
    options.headers['token'] = token;
    options.headers['account'] = userInfo.account;
  }
  
  if (!userInfo && url.startsWith('/server/api/ko-user/mapLogin')) {
    let loginAccount = sessionStorage.getItem('loginAccount');
    options.headers['account'] = loginAccount;
  }
  const accessToken = sessionStorage.getItem('accessToken');
  const refreshToken = sessionStorage.getItem('refreshToken');
  if (accessToken != null && refreshToken != null) {
    options.headers['accessToken'] = accessToken;
    options.headers['refreshToken'] = refreshToken;
  }
  
  console.log('Request Interceptor - Final URL:', url);
  console.log('Request Interceptor - Final Options:', options);
  
  // console.log(options);
  /*console.log(options)
  if(options.url.startsWith("/lxApi") && options.method.toLocaleLowerCase()==="post"){
    options={
      ...options,
      data:{
        ...options.data,
        "serviceKey":"tmiKPqf1niMu5rq1VcG49XKIYmhwDJEh"
      }
    }
  }*/

  return {
    url,
    options,
  };
};
request.interceptors.request.use(authorizationRequestInter);
request.interceptors.response.use(responseInterceptor);

export default request;
