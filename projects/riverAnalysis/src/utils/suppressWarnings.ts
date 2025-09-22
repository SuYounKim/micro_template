/**
 * React 18 호환성 경고 억제 유틸리티
 * 개발 환경에서만 동작하며, 특정 경고 메시지들을 필터링합니다.
 */

const suppressedWarnings = [
  'defaultProps will be removed from function components',
  'findDOMNode is deprecated',
  'Support for defaultProps will be removed from function components',
  'Function components cannot be given refs'
];

export const suppressReactWarnings = () => {
  if (process.env.NODE_ENV === 'development') {
    const originalError = console.error;
    const originalWarn = console.warn;

    console.error = (...args: any[]) => {
      const message = args.join(' ');
      
      // 억제할 경고 메시지 확인
      const shouldSuppress = suppressedWarnings.some(warning => 
        message.includes(warning)
      );

      if (!shouldSuppress) {
        originalError.apply(console, args);
      }
    };

    console.warn = (...args: any[]) => {
      const message = args.join(' ');
      
      // 억제할 경고 메시지 확인
      const shouldSuppress = suppressedWarnings.some(warning => 
        message.includes(warning)
      );

      if (!shouldSuppress) {
        originalWarn.apply(console, args);
      }
    };

    // React의 내부 경고도 억제
    const originalConsoleError = console.error;
    console.error = function(...args) {
      if (
        args[0] &&
        args[0].includes &&
        (args[0].includes('Warning:') || args[0].includes('React does not recognize'))
      ) {
        const message = args[0];
        const shouldSuppress = suppressedWarnings.some(warning => 
          message.includes(warning)
        );
        
        if (shouldSuppress) {
          return;
        }
      }
      return originalConsoleError.apply(this, args);
    };
  }
};

export default suppressReactWarnings; 