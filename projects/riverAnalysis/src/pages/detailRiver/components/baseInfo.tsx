import React, { useEffect } from 'react'
import { useIntl } from 'react-intl'

import styles from './baseInfo.less'
const BaseInfo = (props: any) => {
  const intl = useIntl()
  const { basicInfo, isPanel } = props
  // console.log("gotoBasicInfo", basicInfo)
  return (
    <div style={{ padding: isPanel ? 0 : null }} className={styles.detailOnePackUp}>
      <div className={styles.detailOnePackUpOne}>
        <div>{intl.formatMessage({ id: 'RiverAnalysisDetail.info' })}</div>
        <ul className={styles.commonContent}>
          <li>
            <span>파일명 :</span>
            <span>{basicInfo.simulNm}</span>
          </li>
          <li>
            <span>일시:</span>
            <span>{basicInfo.createDate}</span>
          </li>
          <li>
            <span>결과:</span>
            <span>
              {basicInfo.simulStat == "0" ? <span > 대기중</span> : null}
              {basicInfo.simulStat == "1" ? <span > 진행중</span> : null}
              {basicInfo.simulStat == "2" ? <span > 성공</span> : null}
              {basicInfo.simulStat == "3" ? <span > 실패</span> : null}
            </span>
          </li>
          <li>
            <span>위치:</span>
            <span>{(basicInfo.address)}</span>
          </li>
          <li>
            <span>면적:</span>
            <span>{parseFloat(basicInfo.area).toFixed(3)} m²</span>
          </li>
        </ul>
      </div>
      <div className={styles.detailOnePackUpTwo}>
        <div>하천 범람 분석 정보</div>
        <ul className={styles.commonContent}>
          <li>
            <span>분석 시간 :</span>
            <span>{basicInfo.anlysTime} 시간</span>
          </li>
          <li>
            <span>유량 최대 값  :</span>
            <span>{basicInfo.flMaxVal} ㎥/sec</span>
          </li>
          <li>
            <span>유량 최소 값  :</span>
            <span>{basicInfo.flMinVal} ㎥/sec</span>
          </li>
        </ul>
      </div>
    </div>
  )
}

export default BaseInfo
