# Module Federation 마이크로 앱 템플릿

이 템플릿은 Module Federation을 사용한 React 마이크로 앱을 빠르게 생성할 수 있도록 설계되었습니다. 기존의 하천범람 시뮬레이션 프로젝트를 기반으로 재사용 가능한 템플릿을 만들었습니다.

## 특징

- 🚀 Module Federation을 통한 마이크로 프론트엔드 아키텍처
- ⚛️ React 18 + TypeScript
- 🎨 Ant Design UI 컴포넌트
- 🔧 Webpack 5 + Babel 설정
- 📦 Redux 상태 관리
- 🎯 개발/프로덕션 환경 분리
- 🛠️ 자동화된 프로젝트 생성 스크립트

## 빠른 시작

### 1. 템플릿 생성 (권장)

```bash
# 템플릿 생성 스크립트 실행
node create-microapp.js
```

스크립트가 다음 정보를 요청합니다:
- 앱 이름 (예: myMicroapp)
- 앱 제목 (예: 내 마이크로앱)
- 앱 설명
- 컴포넌트 이름 (예: MyMicroapp)
- 개발자 이름
- 포트 번호 (기본값: 3001)

### 2. 수동 복사 (대안)

```bash
# 템플릿을 새 프로젝트로 복사
cp -r micro-app-template my-new-microapp
cd my-new-microapp

# 템플릿 변수들을 수동으로 교체
# {{APP_NAME}}, {{APP_TITLE}} 등을 실제 값으로 변경
```

### 3. 프로젝트 실행

```bash
# 의존성 설치
yarn install

# 개발 서버 시작
yarn start
```

### 4. 프로젝트 커스터마이징

1. `src/pages/`에 새로운 페이지 추가
2. `src/services/`에 API 서비스 구현
3. `webpack.config.js`에서 Module Federation 설정 수정

## 프로젝트 구조

```
micro-app-template/
├── src/
│   ├── components/          # 재사용 가능한 컴포넌트
│   ├── pages/              # 페이지별 앱
│   │   ├── home/           # 홈 페이지
│   │   └── about/          # About 페이지
│   ├── services/           # API 서비스
│   ├── utils/              # 유틸리티 함수
│   ├── App.tsx             # 메인 앱 컴포넌트
│   ├── bootstrap.tsx       # Module Federation 진입점
│   └── index.tsx           # 앱 진입점
├── public/                 # 정적 파일
├── webpack.config.js       # Webpack 설정
├── package.json            # 프로젝트 설정
└── tsconfig.json           # TypeScript 설정
```

## Module Federation 설정

### Host 앱에서 사용하기

```javascript
// Host 앱의 webpack.config.js
const ModuleFederationPlugin = require('webpack/lib/container/ModuleFederationPlugin');

module.exports = {
  plugins: [
    new ModuleFederationPlugin({
      name: 'host',
      remotes: {
        'my-microapp': 'myMicroapp@http://localhost:3001/remoteEntry.js'
      }
    })
  ]
};
```

### Host 앱에서 컴포넌트 사용

```jsx
import React, { Suspense } from 'react';

const MyMicroapp = React.lazy(() => import('my-microapp/MyMicroapp'));

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <MyMicroapp 
        title="My App"
        env="production"
      />
    </Suspense>
  );
}
```

## 환경 변수

- `NODE_ENV`: development | production
- `PORT`: 개발 서버 포트 (기본값: 3001)
- `PUBLIC_PATH`: 정적 파일 경로

## 스크립트

- `yarn start`: 개발 서버 시작
- `yarn build`: 프로덕션 빌드
- `yarn clean`: 빌드 파일 정리

## 추가 문서

- [사용 가이드](USAGE.md) - 상세한 사용법과 커스터마이징 방법
- [예제 모음](EXAMPLES.md) - 다양한 사용 예제와 패턴

## 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 라이센스

MIT
