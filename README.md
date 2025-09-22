# Module Federation 마이크로 앱 템플릿 프로젝트

이 프로젝트는 Module Federation을 사용한 React 마이크로 앱을 빠르게 생성할 수 있는 템플릿과 기존 하천범람 시뮬레이션 프로젝트를 포함합니다.

## 프로젝트 구조

```
micro_template/
├── micro-app-template/          # Module Federation 마이크로 앱 템플릿
├── projects/
│   └── riverAnalysis/           # 기존 하천범람 시뮬레이션 프로젝트
├── packages/                    # 공통 패키지들
└── 기타 설정 파일들...
```

## 사용법

### 1. 새로운 마이크로 앱 생성

```bash
# 템플릿을 사용하여 새로운 마이크로 앱 생성
yarn create-microapp
```

또는

```bash
# 직접 실행
node micro-app-template/create-microapp.js
```

### 2. 기존 프로젝트 실행

```bash
# 하천범람 시뮬레이션 프로젝트 실행
yarn start:river

# 또는 turbo를 사용하여 실행
turbo run start:river
```

### 3. 다른 워크스페이스 실행

```bash
# UI 컴포넌트 실행
yarn start:ui

# 유틸리티 패키지 실행
yarn start:utils

# 서비스 컴포넌트 실행
yarn start:service
```

### 4. 빌드

```bash
# 모든 프로젝트 빌드
turbo run build

# 특정 프로젝트 빌드
turbo run build:river
```

## 템플릿 사용법

생성된 마이크로 앱은 다음과 같은 특징을 가집니다:

- 🚀 Module Federation을 통한 마이크로 프론트엔드 아키텍처
- ⚛️ React 18 + TypeScript
- 🎨 Ant Design UI 컴포넌트
- 🔧 Webpack 5 + Babel 설정
- 📦 Redux 상태 관리
- 🎯 개발/프로덕션 환경 분리

자세한 사용법은 [micro-app-template/README.md](micro-app-template/README.md)를 참조하세요.

## 개발 환경 설정

```bash
# 의존성 설치
yarn install

# 개발 서버 시작 (안내 메시지 표시)
yarn start
```

## 스크립트 목록

- `yarn start` - 사용 가능한 start 명령어 안내
- `yarn start:river` - 하천범람 시뮬레이션 프로젝트 실행
- `yarn start:ui` - UI 컴포넌트 실행
- `yarn start:utils` - 유틸리티 패키지 실행
- `yarn start:service` - 서비스 컴포넌트 실행
- `yarn create-microapp` - 새로운 마이크로 앱 생성
- `yarn build` - 모든 프로젝트 빌드
- `yarn lint` - 코드 린팅

## 라이센스

MIT