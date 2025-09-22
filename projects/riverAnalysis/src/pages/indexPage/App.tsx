/* eslint-disable no-empty */
import React, { useState, useEffect } from 'react'
import styles from './index.less'
import { Cartesian3 } from '@cesiumgs/cesium-analytics'
import { Button, Calendar, DatePicker, message } from 'antd'
import { MyModelPanel, InputNumber, MyButton } from '@component/ui'
import ModelPanel from '@/components/ModelPanel/ModelPanel'
import { sleep } from '@/utils/common'
import { useIntl } from 'react-intl'
import { getCesiumViewer, getViewerInfo, isCesiumViewerAvailable, removeAllEntities, removeAllDataSources } from '@/utils/cesiumViewer'

//react-redux ++++++++
import { connect } from 'react-redux'
import ListRiver from '../listRiver/App'
import AddRiver from '../addRiver/App'
import DetailRiver from '../detailRiver/App'
// import './index.less'

let multipleLineEntity: any = null
let labelEntity: any = null

const Index = (props: any) => {
  const prefix = 'riverIndexBox'
  const { dispatch, onCloseMicroApp } = props
  const intl = useIntl()
  const [visible, setVisible] = useState(true)
  const [visible2, setVisible2] = useState(false)
  const [visible3, setVisible3] = useState(false)
  const [isList, setIsList] = useState(true)
  const [isAdd, setIsAdd] = useState(false)
  const [isDetail, setIsDetail] = useState(false)
  const [lineWindowCoordinates, setLineWindowCoordinates] = useState<any>({})
  const [numValue, setNumValue] = useState<any>(undefined)
  const [startAdd, setStartAdd] = useState<number>(undefined)
  const [detailObj, setDetailObj] = useState({})
  const [viewerInfo, setViewerInfo] = useState<any>(null)

  useEffect(() => {
    testCesiumViewer()
  }, [])

  // Cesium.Viewer 테스트 함수
  const testCesiumViewer = () => {
    if (isCesiumViewerAvailable(props)) {
      try {
        // 1. 기본 viewer 정보 확인
        const viewerData = getViewerInfo(props)
        
        if (viewerData) {
          setViewerInfo(viewerData)
          console.log('Cesium Viewer 정보:', viewerData)
          message.success('Cesium Viewer 정보를 성공적으로 가져왔습니다.')
        } else {
          message.error('Cesium Viewer 정보를 가져오는데 실패했습니다.')
        }
      } catch (error) {
        console.error('Cesium Viewer 정보 가져오기 실패:', error)
        message.error('Cesium Viewer 정보를 가져오는데 실패했습니다.')
      }
    } else {
      console.error('Cesium Viewer가 사용할 수 없습니다.')
      message.warning('베이스맵이 초기화되지 않았습니다.')
    }
  }

  const isListCallback = (isList: boolean, analysisName?: string) => {
    setIsList(isList)
    setIsDetail(!isList)
    setIsAdd(!isList)
  }

  const isAddCallback = (isAdd: boolean) => {
    setIsAdd(isAdd)
    setIsList(!isAdd)
    setIsDetail(!isAdd)
  }

  const isDetailCallback = (isDetail: boolean, obj?: any) => {
    console.log('obj ::::::::::', obj)
    setIsDetail(isDetail)
    setIsList(!isDetail)
    setIsAdd(!isDetail)
    if (obj) {
      setDetailObj(obj)
    }
  }

  const drawLineCallback = (coordinates: any) => {
    setLineWindowCoordinates(coordinates)
  }

  const viewBuildingCallback = (obj: any) => {
    setDetailObj(obj)
  }

  const modal3Visible = (value: any) => {
    setNumValue(value)
  }

  const onNumChange = (value: any) => {
    if (value) {
      setNumValue(value)
    } else {
      setNumValue(undefined)
    }
  }

  return (
    <div className={styles.indexBox}>
      <ModelPanel
        visible={visible}
        handleClose={() => {
          onCloseMicroApp()
          removeAllEntities(props)
          removeAllDataSources(props)
        }}
        styles={{ position: 'fixed', width: '510px', top: '30px', left: '10px', zIndex: 1000, height: 'auto' }}
      >
        {/* Viewer 정보 표시 */}
        {viewerInfo && (
          <div style={{ marginBottom: '10px', padding: '10px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
            <h3>Cesium Viewer 상태</h3>
            <p>이미지 레이어 수: {viewerInfo.imageryLayers}</p>
            <p>엔티티 수: {viewerInfo.entities}</p>
            <Button onClick={testCesiumViewer} type="primary" size="small" style={{ marginBottom: '10px' }}>
              Viewer 정보 새로고침
            </Button>
          </div>
        )}
        
        {isList && <ListRiver isAddCallback={isAddCallback} isDetailCallback={isDetailCallback} {...props} />}
        {isAdd && <AddRiver modal3Visible={modal3Visible} isListCallback={isListCallback} drawLineCallback={drawLineCallback} isFromHeight={numValue} startAdd={startAdd} {...props} />}
        {isDetail && <DetailRiver detailObj={detailObj} isListCallback={isListCallback} viewBuildingCallback={viewBuildingCallback} {...props} />}
      </ModelPanel>
      <ModelPanel
        visible={visible2}
        handleClose={() => {
          setVisible2(false)
        }}
        styles={{
          width: '330px',
          position: 'fixed',
          right: '240px',
          bottom: '110px',
          zIndex: 1200,
        }}
      >
        <div className={styles[`${prefix}-tuli`]}>
          <div className={styles[`${prefix}-tuli-li`]}>
            <div className={[styles[`${prefix}-tuli-li-color`], styles[`${prefix}-tuli-li-color1`]].join(' ')}>1-10 </div>
            <span>10년 이하 건축물</span>
          </div>
          <div className={styles[`${prefix}-tuli-li`]}>
            <div className={[styles[`${prefix}-tuli-li-color`], styles[`${prefix}-tuli-li-color2`]].join(' ')}>11 - 19</div>
            <span>11-19년 건축물</span>
          </div>
          <div className={styles[`${prefix}-tuli-li`]}>
            <div className={[styles[`${prefix}-tuli-li-color`], styles[`${prefix}-tuli-li-color3`]].join(' ')}>20 - 29</div>
            <span>20-29년 노후건축물</span>
          </div>
          <div className={styles[`${prefix}-tuli-li`]}>
            <div className={[styles[`${prefix}-tuli-li-color`], styles[`${prefix}-tuli-li-color4`]].join(' ')}>30 -</div>
            <span>30년이상 노후건축물</span>
          </div>
        </div>
      </ModelPanel>
      <MyModelPanel
        visible={visible3}
        showClose={false}
        handleClose={() => {
          setVisible3(false)
        }}
        // styles={{ position: 'fixed', width: '200px', top: '30px', left: '530px', zIndex: 1000 }}
        styles={{ position: 'fixed', width: '200px', top: lineWindowCoordinates.y, left: lineWindowCoordinates.x, zIndex: 1000 }}
      >
        <div className={styles.analysisModal}>
          {/* <div className={styles.analysisModalTitle}>{intl.formatMessage({ id: 'RiverAnalysisAdd.title1' })}</div>
          <Input onChange={(e: any) => setAnalysisName(e.target.value)} value={analysisName} placeholder={intl.formatMessage({ id: 'RiverAnalysisAdd.placeh5' })} />
          <div style={{ textAlign: 'center' }}>
            <MyButton onClick={handleSure} style={{ width: '100px' }} type="primary">
              {intl.formatMessage({ id: 'RiverAnalysisAdd.btn10' })}
            </MyButton>
          </div> */}
          <div className={styles.addBoxFourContentBottom}>
            <div>
              <span style={{ marginRight: '16px' }}>{intl.formatMessage({ id: 'RiverAnalysisAdd.left5' })}:</span>
              <InputNumber min={0.1} max={20} onChange={onNumChange}  value={numValue} placeholder={intl.formatMessage({ id: 'RiverAnalysisAdd.placeh3' })} style={{ width: 100 }} />
            </div>
            <div>
              <div style={{ fontSize: '12px', textAlign: 'right' }}>{intl.formatMessage({ id: 'RiverAnalysisAdd.tip4' })}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <MyButton
                onClick={() => {
                  if (numValue) {
                    setVisible3(false)
                    if (numValue > 20) {
                      setNumValue(20)
                    } else if (numValue < 0.1) {
                      setNumValue(0.1)
                    }
                    const num = parseFloat(numValue).toFixed(1)
                    setNumValue(num)
                  } else {
                    message.warning('값을 입력해주세요')
                  }
                }}
                type="primary"
              >
                완료
              </MyButton>
            </div>
          </div>
        </div>
      </MyModelPanel>
    </div>
  )
}
//react-redux ++++++++
const mapStateToProps = (state: any) => {
  return {
    ...state.global.childComponentState,
  }
}

export default connect(mapStateToProps)(Index)
