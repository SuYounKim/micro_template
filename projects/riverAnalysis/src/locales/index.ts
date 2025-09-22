import zhCN from '@/locales/zh_CN'
import koKR from '@/locales/ko_KR'
import zh_CN from 'antd/es/locale/zh_CN'
import ko_KR from 'antd/es/locale/ko_KR'
/**
 *
 * @param lang zh_CN | ko_KR
 * @returns
 */
function loadLocale(lang: string) {
  let locale = null
  let message = null
  let antLocale = null
  switch (lang) {
    case 'ko-KR':
      locale = 'ko-KR'
      message = koKR
      antLocale = ko_KR
      break
    case 'zh-CN':
      locale = 'zh-CN'
      message = zhCN
      antLocale = zh_CN
      break
    default:
      locale = 'ko-KR'
      message = koKR
      antLocale = ko_KR
      break
  }
  return { locale, message, antLocale }
}
export { loadLocale }
