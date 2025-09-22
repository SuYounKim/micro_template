import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Result, Button } from 'antd';

interface Props {
  children?: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    // 다음 렌더링에서 fallback UI를 보여주기 위해 state를 업데이트합니다.
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // 에러 로깅 서비스에 에러를 기록할 수 있습니다.
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    this.setState({
      error,
      errorInfo
    });
  }

  private handleReload = () => {
    // 컴포넌트를 리셋합니다.
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
    
    // 페이지를 새로고침합니다.
    window.location.reload();
  };

  private handleReset = () => {
    // 컴포넌트만 리셋합니다.
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  public render() {
    if (this.state.hasError) {
      // 커스텀 fallback UI가 제공되면 사용하고, 그렇지 않으면 기본 UI를 사용합니다.
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div style={{ padding: '50px', textAlign: 'center' }}>
          <Result
            status="error"
            title="앱에서 오류가 발생했습니다"
            subTitle="예상치 못한 오류가 발생했습니다. 페이지를 새로고침하거나 다시 시도해주세요."
            extra={[
              <Button type="primary" key="reload" onClick={this.handleReload}>
                페이지 새로고침
              </Button>,
              <Button key="reset" onClick={this.handleReset}>
                다시 시도
              </Button>,
            ]}
          >
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div style={{ 
                textAlign: 'left', 
                marginTop: '20px', 
                padding: '10px', 
                backgroundColor: '#f5f5f5',
                borderRadius: '4px',
                fontFamily: 'monospace',
                fontSize: '12px',
                overflow: 'auto'
              }}>
                <details>
                  <summary style={{ cursor: 'pointer', marginBottom: '10px' }}>
                    <strong>개발자 정보 (개발 환경에서만 표시)</strong>
                  </summary>
                  <pre>
                    <strong>Error:</strong> {this.state.error.message}
                    {'\n\n'}
                    <strong>Stack Trace:</strong>
                    {'\n'}{this.state.error.stack}
                    {'\n\n'}
                    <strong>Component Stack:</strong>
                    {'\n'}{this.state.errorInfo?.componentStack}
                  </pre>
                </details>
              </div>
            )}
          </Result>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary; 