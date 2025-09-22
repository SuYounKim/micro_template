// HTTP 요청 유틸리티

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: any;
  timeout?: number;
}

export interface ApiResponse<T = any> {
  data: T;
  status: number;
  message?: string;
  success: boolean;
}

class RequestError extends Error {
  constructor(
    message: string,
    public status: number,
    public response?: Response
  ) {
    super(message);
    this.name = 'RequestError';
  }
}

// 기본 요청 함수
export const request = async <T = any>(
  url: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> => {
  const {
    method = 'GET',
    headers = {},
    body,
    timeout = 10000
  } = options;

  // 기본 헤더 설정
  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // 토큰이 있으면 Authorization 헤더 추가
  const token = localStorage.getItem('token');
  if (token) {
    defaultHeaders.Authorization = `Bearer ${token}`;
  }

  const config: RequestInit = {
    method,
    headers: { ...defaultHeaders, ...headers },
    body: body ? JSON.stringify(body) : undefined,
  };

  // 타임아웃 설정
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  config.signal = controller.signal;

  try {
    const response = await fetch(url, config);
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new RequestError(
        `HTTP error! status: ${response.status}`,
        response.status,
        response
      );
    }

    const data = await response.json();
    return {
      data,
      status: response.status,
      success: true
    };
  } catch (error) {
    clearTimeout(timeoutId);
    
    if (error instanceof RequestError) {
      throw error;
    }
    
    if (error instanceof Error && error.name === 'AbortError') {
      throw new RequestError('Request timeout', 408);
    }
    
    throw new RequestError(
      error instanceof Error ? error.message : 'Unknown error',
      0
    );
  }
};

// 편의 메서드들
export const api = {
  get: <T = any>(url: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(url, { ...options, method: 'GET' }),
  
  post: <T = any>(url: string, body?: any, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(url, { ...options, method: 'POST', body }),
  
  put: <T = any>(url: string, body?: any, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(url, { ...options, method: 'PUT', body }),
  
  delete: <T = any>(url: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(url, { ...options, method: 'DELETE' }),
  
  patch: <T = any>(url: string, body?: any, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(url, { ...options, method: 'PATCH', body }),
};

// 인터셉터 설정
export const setupInterceptors = () => {
  // 요청 인터셉터
  const originalRequest = window.fetch;
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    // 요청 전 로깅
    console.log('Request:', input, init);
    
    try {
      const response = await originalRequest(input, init);
      console.log('Response:', response);
      return response;
    } catch (error) {
      console.error('Request error:', error);
      throw error;
    }
  };
};
