// import fs from 'fs';
// import path from 'path';
const fs = require('fs');
const path = require('path');
const PROJECT_NAME = 'monorepo'
let currentFilePath = ''
function containsChineseCharacters(text) {
  const pattern = /[\u4e00-\u9fa5]/;
  return pattern.test(text);
}

function checkRelativePathFileForChinese(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  return containsChineseCharacters(content);
}

function checkAbsolutePathFileForChinese(filePath) {
  // const currentModulePath = decodeURIComponent(new URL(import.meta.url).pathname); // es module
  // const projectDirectory = currentModulePath.split(PROJECTNAME)[0] + PROJECTNAME;  // es module

  const projectDirectory = decodeURIComponent(__dirname); // commonjs
  const result = projectDirectory.replace(new RegExp(`${PROJECT_NAME}.*`), PROJECT_NAME + '/')

  // Need to remove the path behind PROJECTNAME in currentModulePath
  const absolutePath = path.join(result, filePath);
  currentFilePath = absolutePath
  const content = fs.readFileSync(absolutePath, 'utf-8');
  return containsChineseCharacters(content);
}


function checkFileForChinese(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  return containsChineseCharacters(content);
}
function checkDirectoryForChinese(directoryPath) {
  const files = fs.readdirSync(directoryPath);
  const blockedFolders = ['.turbo', 'node_modules', 'asserts', 'zh_CN.ts']
  const blockedFiles = ['zh_CN.ts']
  for (const file of files) {
    const filePath = path.join(directoryPath, file);
    const stats = fs.statSync(filePath);

    if (stats.isDirectory()) {
      if (blockedFolders.includes(file)) {
        continue;
      }
      if (checkDirectoryForChinese(filePath)) {
        return true;
      }
    } else {
      if (blockedFiles.includes(file)) {
        continue;
      }
      if (checkFileForChinese(filePath)) {
        return true;
      }
    }
  }

  return false;
}

// A relative path and an absolute path
const RelativefilePath = './checkContainChinese.js';
const AbsolutefilePath = 'projects/undergroundAnalysis/src/pages/indexPage/page/pageOneResult.tsx';
const directoryPath = 'projects/riverAnalysis/src/pages/detailRiver'; // projects/riverAnalysis

// const hasChineseCharacters = checkRelativePathFileForChinese(RelativefilePath);
const hasChineseCharacters = checkAbsolutePathFileForChinese(AbsolutefilePath);
// const hasChineseCharacters = checkDirectoryForChinese(directoryPath);


if (hasChineseCharacters) {
  // console.log(`Chinese text exist in the file: ${currentFilePath}`);
} else {
  // console.log(`Chinese text don't exist in the file: ${currentFilePath}`)
}
