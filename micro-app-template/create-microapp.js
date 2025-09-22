#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// 색상 코드
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

// 로그 함수들
const log = {
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  warn: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  step: (msg) => console.log(`${colors.cyan}→${colors.reset} ${msg}`)
};

// 템플릿 변수들
const templateVars = {
  '{{APP_NAME}}': '',
  '{{APP_TITLE}}': '',
  '{{APP_DESCRIPTION}}': '',
  '{{APP_COMPONENT}}': '',
  '{{AUTHOR}}': '',
  '{{PORT}}': '3001'
};

// 사용자 입력 받기
function getUserInput() {
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise((resolve) => {
    const inputs = {};
    
    const askQuestion = (question, key) => {
      return new Promise((res) => {
        rl.question(question, (answer) => {
          inputs[key] = answer.trim();
          res();
        });
      });
    };

    const questions = [
      { q: '앱 이름을 입력하세요 (예: myMicroapp): ', k: 'APP_NAME' },
      { q: '앱 제목을 입력하세요 (예: 내 마이크로앱): ', k: 'APP_TITLE' },
      { q: '앱 설명을 입력하세요: ', k: 'APP_DESCRIPTION' },
      { q: '컴포넌트 이름을 입력하세요 (예: MyMicroapp): ', k: 'APP_COMPONENT' },
      { q: '개발자 이름을 입력하세요: ', k: 'AUTHOR' },
      { q: '포트 번호를 입력하세요 (기본값: 3001): ', k: 'PORT' }
    ];

    const askAll = async () => {
      for (const { q, k } of questions) {
        await askQuestion(q, k);
      }
      rl.close();
      resolve(inputs);
    };

    askAll();
  });
}

// 파일 내용에서 템플릿 변수 치환
function replaceTemplateVars(content, vars) {
  let result = content;
  for (const [placeholder, value] of Object.entries(vars)) {
    result = result.replace(new RegExp(placeholder, 'g'), value);
  }
  return result;
}

// 디렉토리 복사 (템플릿 변수 치환 포함)
function copyDirectory(src, dest, vars) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const items = fs.readdirSync(src);
  
  for (const item of items) {
    const srcPath = path.join(src, item);
    const destPath = path.join(dest, item);
    
    if (fs.statSync(srcPath).isDirectory()) {
      copyDirectory(srcPath, destPath, vars);
    } else {
      const content = fs.readFileSync(srcPath, 'utf8');
      const replacedContent = replaceTemplateVars(content, vars);
      fs.writeFileSync(destPath, replacedContent);
    }
  }
}

// 메인 함수
async function main() {
  try {
    console.log(`${colors.bright}${colors.cyan}Module Federation 마이크로 앱 생성기${colors.reset}\n`);
    
    // 사용자 입력 받기
    const inputs = await getUserInput();
    
    // 템플릿 변수 설정
    const vars = {
      '{{APP_NAME}}': inputs.APP_NAME || 'myMicroapp',
      '{{APP_TITLE}}': inputs.APP_TITLE || '내 마이크로앱',
      '{{APP_DESCRIPTION}}': inputs.APP_DESCRIPTION || 'Module Federation 마이크로 앱',
      '{{APP_COMPONENT}}': inputs.APP_COMPONENT || 'MyMicroapp',
      '{{AUTHOR}}': inputs.AUTHOR || 'Developer',
      '{{PORT}}': inputs.PORT || '3001'
    };

    const appName = vars['{{APP_NAME}}'];
    const targetDir = path.join(process.cwd(), appName);

    // 대상 디렉토리가 이미 존재하는지 확인
    if (fs.existsSync(targetDir)) {
      log.error(`디렉토리 '${appName}'이 이미 존재합니다.`);
      process.exit(1);
    }

    log.step('템플릿 파일들을 복사하는 중...');
    
    // 템플릿 디렉토리 경로
    const templateDir = path.join(__dirname);
    
    // 템플릿 복사 (템플릿 변수 치환 포함)
    copyDirectory(templateDir, targetDir, vars);

    log.success(`마이크로 앱 '${appName}'이 생성되었습니다!`);

    // package.json에서 앱 이름 업데이트
    const packageJsonPath = path.join(targetDir, 'package.json');
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    packageJson.name = appName;
    fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));

    log.step('의존성을 설치하는 중...');
    
    // 의존성 설치
    try {
      execSync('yarn install', { cwd: targetDir, stdio: 'inherit' });
      log.success('의존성 설치가 완료되었습니다!');
    } catch (error) {
      log.warn('yarn 설치에 실패했습니다. npm을 사용해보세요.');
      try {
        execSync('npm install', { cwd: targetDir, stdio: 'inherit' });
        log.success('의존성 설치가 완료되었습니다!');
      } catch (npmError) {
        log.error('의존성 설치에 실패했습니다. 수동으로 설치해주세요.');
      }
    }

    console.log(`\n${colors.bright}${colors.green}생성 완료!${colors.reset}`);
    console.log(`\n다음 명령어로 개발 서버를 시작할 수 있습니다:`);
    console.log(`${colors.cyan}  cd ${appName}${colors.reset}`);
    console.log(`${colors.cyan}  yarn start${colors.reset}`);
    console.log(`\n또는`);
    console.log(`${colors.cyan}  cd ${appName}${colors.reset}`);
    console.log(`${colors.cyan}  npm start${colors.reset}`);

  } catch (error) {
    log.error(`오류가 발생했습니다: ${error.message}`);
    process.exit(1);
  }
}

// 스크립트 실행
if (require.main === module) {
  main();
}

module.exports = { main, replaceTemplateVars, copyDirectory };
