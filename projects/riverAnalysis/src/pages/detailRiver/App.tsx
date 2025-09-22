import React, { useState, useEffect, useRef } from 'react'
import ReactDOM from 'react-dom'
import { Cartesian3, Entity } from '@cesiumgs/cesium-analytics'
import * as Cesium from '@cesiumgs/cesium-analytics'
import { MyModelPanel, MyButton, Table } from '@component/ui'
import ModelPanel from '@/components/ModelPanel/ModelPanel'
import { LeftOutlined, UploadOutlined, CaretDownOutlined, CaretUpOutlined } from '@ant-design/icons'
import { getLod1Height, reportDown, uploadImg } from '@/services'
import { Space, Collapse, message, Upload } from 'antd'
import { basicInfo } from './data'
import { useIntl } from 'react-intl'
import legendImg from './legend.png'
import TimeSlider from './components/TimeSlider'
import { connect } from 'react-redux'
import riverStaticConfig from '@/public/config'
import GeoTiffUtil from '@/utils/geotiffutil'
import BaseInfo from './components/baseInfo'
import { queryAgingBuildings } from '@/services/index'
import styles from './index.less'
import { getBlob } from "@packages/utils";
import { getGeojson } from '@/services/index'
import PoiImage from './point.png'
const { Panel } = Collapse

const PANE_KEY = '1'
const { Dragger } = Upload
const prefix = 'detailBox'
let tilesData: any = null;
let layerInst: any = null;

// const tilesData = useRef(null);
// const layerInst = useRef(null);

import { AppConfig } from "@/static/config"
const Index = (props: any) => {
  const { user, dispatch, coverage, isListCallback, detailObj, Geotiffutil, sendPropsToBasemap, sendCesiumViewToBasemap } = props
  // console.log("coverage9999999999999", coverage)
  const intl = useIntl()
  const [isList, setIsList] = useState(false)
  const [collapseKey, setCollapseKey] = useState([])
  const [isLegendOpen, setIsLegendOpen] = useState(false)
  const [visible, setVisible] = useState(false)
  const [tifFileData, setTifFileData] = useState<any>([])
  const [buildData, setbuildData] = useState([])

  const [pageNo, setPageNo] = useState(1)
  const [total, settotal] = useState(0)
  const [pageSize, setPageSize] = useState(5)
  const [loadingDownload, setLoadingDownload] = useState(false);
  const [lod1Height, setLod1Height] = useState<number>(0);
  const [timeSlider, setTimeSlier] = useState(true);
  //
  const columns = [
    {
      title: "번호",
      dataIndex: 'id',
      render: (text: any, record: any, index: number) => `${index + 1}`,
    },
    {
      title: "주소",
      dataIndex: 'addr',
      key: 'addr',
    },
    {
      title: "건물명",
      dataIndex: 'bldNm',
      key: 'bldNm',
    },
    {
      title: "노후도",
      dataIndex: 'spanuatYycnt',
      key: 'spanuatYycnt',
    }, {
      title: "층수",
      dataIndex: 'grndFlr',
      key: 'grndFlr',
    },
  ]
  useEffect(() => {

    initTileLayer();
    
    // 베이스맵으로 간단한 props 전달
    if (sendPropsToBasemap) {
      sendPropsToBasemap({
        type: 'RIVER_ANALYSIS_DETAIL',
        title: '하천범람 시뮬레이션 - props 전달',
        detailObj: detailObj,
        timestamp: new Date().toISOString()
      });
    }
    
    return () => {
      window.cviewer.scene.primitives.remove(tilesData);
      layerInst = null;
      tilesData = null;

      // poi icon 초기화
      if (window.cviewer && window.cviewer.entities && window.cviewer.entities.values) {
        window.cviewer.entities.values.forEach((entity: any) => {
          if (window.cviewer.entities.values) {
            window.cviewer.entities.remove(entity)
          }
        })
      }  
    }
  }, []);

  const initTileLayer = async () => {
    
    tilesData = await Cesium.Cesium3DTileset.fromUrl(
      new Cesium.Resource({
        url: AppConfig.lod1,
        headers: {
          Authorization: 'musls',
          'x-lpid': '',
          'x-upid': '',
          'x-uid': '',
          'x-lid': "1481881318496894978",
        },
      }),
    );

    layerInst = window.cviewer.scene.primitives.add(tilesData);
    getbuildData()
  }

  const handleReturn = () => {
    setIsList(true)
    isListCallback(true)
  }

  const renderCollapse = () => {
    return (
      <div className={`${styles.collapseBox} ${styles.commonTitle}`}>
        <div style={{ fontSize: '16px' }}>{intl.formatMessage({ id: 'RiverAnalysisDetail.label' })}</div>
        <div>{collapseKey.length > 0 && collapseKey.includes(PANE_KEY) ? <CaretUpOutlined style={{ fontSize: '26px', color: '#ffc000' }} /> : <CaretDownOutlined style={{ fontSize: '26px' }} />}</div>
      </div>
    )
  }
  const getbuildData = async () => {
    if (detailObj.geomFiles && detailObj.geomFiles.length > 0) {
      let item = detailObj.geomFiles[0]
      let arr = item.path.split("share-files")
      let newUrl = AppConfig.lxdt_shareUrl + arr[1] + "/" + item.name + item.ext
      let geojson = await fetch(newUrl);
      let geomStr = await geojson.text();

      let result = await queryAgingBuildings({ epsgCd: '4326', geom: geomStr, userId: user.account });

      if (result.returnCode == "200") {
        // setbuildData(result.contents)
        // settotal(result.contents.length)
        // 건물 조회 API 사용 시 주소 정보 있는 건물들만 저장
        let filteredContents = result.contents.filter((item: { addr: any }) => item.addr != null);
        setbuildData(filteredContents)
        settotal(filteredContents.length)
      }
    }
  }

  // 범람 피해 건물 정보 리스트에서 건물 클릭 시 해당 위치로 이동
  const handleRowClick = async (record: any) => {
    // 이전에 존재하는 poi icon 초기화
    if (window.cviewer && window.cviewer.entities && window.cviewer.entities.values) {
      window.cviewer.entities.values.forEach((entity: any) => {
        if (window.cviewer.entities.values) {
          window.cviewer.entities.remove(entity)
        }
      })
    }

    const nfId = record.nfId;
    try {
      const res = await getLod1Height({ nfId: nfId });
      if (res.code == 200 &&
        res.data &&
        res.data.content &&
        res.data.content.length > 0) {
        let height = res.data.content[0].bldh_bv
        setLod1Height(height);
        let finalHeight = height + 45;

        const geomCenterString = record.geomCenter;
        const match = geomCenterString.match(/POINT\(([^ ]+) ([^ ]+)\)/);

        if (match && match.length === 3) {
          const longitude = parseFloat(match[1]);
          const latitude = parseFloat(match[2]);

          const position = Cesium.Cartesian3.fromDegrees(longitude, latitude, 500);

          window.cviewer.camera.flyTo({
            destination: position,
            orientation: {
              heading: Cesium.Math.toRadians(0),
              pitch: Cesium.Math.toRadians(-90),
              roll: Cesium.Math.toRadians(0)
            },
          });

          const billboard = new Cesium.BillboardGraphics({
            image: PoiImage,
            scale: 1,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          });

          const entity = new Entity({
            position: Cesium.Cartesian3.fromDegrees(longitude, latitude, finalHeight),
            billboard: billboard,
          });

          window.cviewer.entities.add(entity);
        }
      };
    } catch (error) {
      message.warning('handleRowClick height error');
    }
  }

  const viewDamagedBuilding = async () => {
    setVisible(true)
    if (buildData && buildData.length > 0) {
      let conditionsArr = buildData.map((item: any) => {
        let spanuatYycnt = item.spanuatYycnt ? Number(item.spanuatYycnt) : 0;
        let color = '#24BBF2';
        if (0 <= spanuatYycnt && spanuatYycnt < 1) {
          color = '#ffffff';
        } else if (1 <= spanuatYycnt && spanuatYycnt <= 10) {
          color = '#24BBF2';
        } else if (11 <= spanuatYycnt && spanuatYycnt <= 19) {
          color = '#24BB69';
        } else if (20 <= spanuatYycnt && spanuatYycnt <= 29) {
          color = '#FFFF24';
        } else if (30 <= spanuatYycnt) {
          color = '#FF0000';
        }

        return ["${NF_ID} === '" + item.nfId + "'", `color('${color}')`];
      });
      conditionsArr.push(['true', "color('#FFFFFF')"]);
      if (layerInst) {
        layerInst.style = new Cesium.Cesium3DTileStyle({
          color: {
            conditions: conditionsArr,
          },
        });
      }
    }
    props.viewBuildingCallback(true)
    // let result = await queryAgingBuildings({ epsgCd: '4326', geom: str, userId: user.userid });
    // console.log("result", result)
    // if (result.returnCode == "200") {

    //   setbuildData(result.contents)
    //   settotal(result.contents.length)
    // }
    // props.viewBuildingCallback(true)
  }

  const uploadProps = {
    name: 'file',
    action: '/server/api/file/upload',
    accept: '.png,.jpg,.tif',
    headers: {
      authorization: '',
    },
    data: {
      userAccount: 'devonpoom4',
    },
    maxCount: 1,
    // showUploadList: false,
    onChange(info: any) {
      const { status } = info.file
      const { file } = info
      if (status !== 'uploading') {
        // console.log(info.file, info.fileList)
      }
      if (status === 'done') {
        // console.log(info.file, 'file')
        message.success(`${info.file.name} file uploaded successfully.`)
        if (file.response && file.response.code == 200) {
          if (file.response.data.fileSuffix == '.tif') {
            let newUrl = AppConfig.flightUrl1 + file.response.data.fileUrl
            // console.log(newUrl, 'newUrl')
            let tiffUtil = new GeoTiffUtil()
            tiffUtil.init(newUrl).then(() => {
              let hw = tiffUtil.getWidthHeight()
              // console.log(hw, 'hw')
              tiffUtil
                .getRasters()
                .then((rs: any) => {
                  // console.log(rs, 'rs')
                  const [red = [], green = [], blue = []] = rs
                  let canvas = document.createElement('canvas')
                  canvas.width = hw.width
                  canvas.height = hw.height
                  let ctx = canvas.getContext('2d')
                  let imageData = ctx.createImageData(hw.width, hw.height)
                  for (let i = 0; i < imageData.data.length / 4; i++) {
                    imageData.data[i * 4 + 0] = red[i]
                    imageData.data[i * 4 + 1] = green[i] || 0
                    imageData.data[i * 4 + 2] = blue[i] || 0
                    imageData.data[i * 4 + 3] = red[i] === 0 ? 0 : 255
                  }
                  ctx.putImageData(imageData, 0, 0)
                  let temp1 = {
                    key: file.response.fileName,
                    fileNm: file.response.data.fileName,
                    fileNmOriginal: file.name,
                    filePath: canvas.toDataURL(),
                    fielSize: file.size,
                    fielExt: file.response.data.fileSuffix,
                    date: new Date().getFullYear() + '.' + (new Date().getMonth() + 1) + '.' + new Date().getDate(),
                  }
                  // console.log([...tifFileData, temp1], 'newarr')
                  setTifFileData([...tifFileData, temp1])
                })
                .catch((error: any) => {
                  // console.log(error, 'error')
                })
            })
          } else {
            let temp = {
              key: file.response.fileName,
              fileNm: file.response.data.fileName,
              fileNmOriginal: file.name,
              filePath: AppConfig.flightUrl1 + file.response.data.fileUrl,
              fielSize: file.size,
              fielExt: file.response.data.fileSuffix,
              date: new Date().getFullYear() + '.' + (new Date().getMonth() + 1) + '.' + new Date().getDate(),
            }
            setTifFileData([...tifFileData, temp])
          }
        }
      } else if (status === 'error') {
        message.error(`${info.file.name} file upload failed.`)
      }
    },
  }

  const handleReportDownload = async () => {
    // console.log('report download detailObj', detailObj);
    // console.log('report download buildData', buildData);
    let obj;
    let blob = await getBlob(window.cviewer);
    let file = new window.File([blob], `${detailObj.simulNm}.png`);
    // console.log('file : ', file);
    let formData = new FormData();
    formData.append('multipartFile', file);
    formData.append('name', file.name);
    formData.append('path', detailObj.geomFiles[0].path);
    let imgfile = await uploadImg(formData)

    let imgPath = "";
    if (imgfile.code === 200) {
      imgPath = imgfile.data.path + '/' + imgfile.data.name;
    }

    setLoadingDownload(true);
    if (detailObj && buildData) {
      obj = {
        template: "docx3",
        payload: {
          data1: detailObj.createDate,                  // 분석 일시
          data2: detailObj.simulNm,                     // 시뮬레이션명
          data3: detailObj.address,                     // 위치
          data4: detailObj.anlysTime,                   // 분석 시간간
          data5: detailObj.flMaxVal + 'm²',            // 유량 최대 값
          data6: detailObj.flMinVal + 'm²',            // 유량 최소 값
          data7: buildData.length + '동',               // 피해 건물 수
          image: imgPath,                                  // 지도 화면
          data8: detailObj.depMaxVal,                   // 최대 수심 깊이
          data9: detailObj.depMinVal,                   // 최소 수심 깊이
          table1: []
        },
      }
      for (let index = 0; index < buildData.length; index++) {
        obj.payload.table1.push({
          c1: (index + 1).toString(),
          c2: buildData[index].addr,
          c3: buildData[index].bldNm,
          c4: buildData[index].spanuatYycnt,
          c5: buildData[index].grndFlr
        });
      }
    }

    // console.log('report data : ', obj);

    let res = await reportDown(obj);
    // console.log('report down res', res);
    if (res.code == 200) {
      let url = AppConfig.flightUrl1 + res.data.url;
      fetch(url)
        .then((res) => {
          return res.blob();
        })
        .then((blob) => {
          const link = document.createElement('a');
          link.style.display = 'none';
          link.download = '하천 범람 분석';
          link.href = URL.createObjectURL(blob);
          document.body.appendChild(link);
          link.click();
          URL.revokeObjectURL(link.href);
          document.body.removeChild(link);
          setLoadingDownload(false);
        });
    }
  }

  const handleShpDownload = () => {
    if (detailObj.maxFiles.length > 0) {
      let result = detailObj.maxFiles[0]
      let newurl = result.path.split("share-files")
      let url = AppConfig.lxdt_shareUrl + newurl[1] + "/" + result.name + result.ext
      // console.log(url)
      fetch(url)
        .then((res) => {
          return res.blob();
        })
        .then((blob) => {
          const link = document.createElement('a');
          link.style.display = 'none';
          link.download = result.name;
          link.href = URL.createObjectURL(blob);
          document.body.appendChild(link);
          link.click();
          URL.revokeObjectURL(link.href);
          document.body.removeChild(link);
        });
    }
  }

  const showTimeSlider = () => {
    setTimeSlier(prevState => !prevState);
  }

  return (
    <div className={styles.detailBox}>
      <div className={styles.detailTitle}>
        <div className={styles.leftIcon}>
          <LeftOutlined onClick={handleReturn} />
        </div>
        <div className={styles.title}>
          {intl.formatMessage({ id: 'RiverAnalysisDetail.title' })}
        </div>
        <div></div>
      </div>
      <div className={styles.uploadForm}>
        {/* <Dragger {...uploadProps}>
          <p className="ant-upload-text">파일을 드래그 앤 드롭하여 업로드 하세요.</p>
        </Dragger> */}
        {/* <AnalyseTifFile user={user} riverStaticConfig={riverStaticConfig} 
        >

        </AnalyseTifFile> */}
      </div>
      <div className={styles.detailOne}>
        <Collapse
          ghost
          bordered={false}
          onChange={(e: any) => {
            setCollapseKey(e)
          }}
        // defaultActiveKey={[PANE_KEY]}
        >
          <Panel showArrow={false} header={renderCollapse()} key={PANE_KEY}>
            <div>
              <BaseInfo basicInfo={detailObj} isPanel={true} />
              <div className={styles.detailOnePackUpThree}>
                <div>제방 설정 정보</div>
                <ul>
                  <li>
                    <span>제방선 – 1</span>
                    <span>( 제방 높이 {detailObj.riverLeveeLines.length > 0 ? detailObj.riverLeveeLines[0].height : 0} m )
                    </span>
                  </li>
                  <li>
                    <span>제방선 – 2</span>
                    <span>( 제방 높이 {detailObj.riverLeveeLines.length > 1 ? detailObj.riverLeveeLines[1].height : 0} m ) </span>
                  </li>
                </ul>
              </div>
              <div className={styles.detailOnePackUpFour}>
                <div>고급 설정 정보</div>
                <div className={styles.detailOnePackUpFourBox}>
                  <ul>
                    <li>
                      <span>조도계수 : </span>
                      <span>{detailObj.rghnsCffcnt}</span>
                    </li>
                    <li>
                      <span>하도 경사 : </span>
                      <span>{detailObj.frctnSlpe}</span>
                    </li>
                    <li>
                      <span>분석 컴퓨테이션 간격 :</span>
                      <span>{detailObj.cmptnIntvl}</span>
                    </li>
                  </ul>
                  {/* <div>
                    <MyButton>{intl.formatMessage({ id: 'RiverAnalysisDetail.label15' })}</MyButton>
                  </div> */}
                </div>
              </div>
            </div>
          </Panel>
        </Collapse>
        {!collapseKey.includes(PANE_KEY) && <BaseInfo basicInfo={detailObj} />}
      </div>
      <div className={styles.detailTwo}>
        <div className={styles.commonTitle}>{intl.formatMessage({ id: 'RiverAnalysisDetail.label1' })}</div>
        <ul>
          <li className={styles.detailTwoBox}>
            <li>
              <span>{intl.formatMessage({ id: 'RiverAnalysisDetail.label5' })}</span>
              <span>{total}</span>
              <span>{intl.formatMessage({ id: 'RiverAnalysisDetail.label6' })}</span>
            </li>
            <li>
              <MyButton onClick={viewDamagedBuilding} type="primary">
                {intl.formatMessage({ id: 'RiverAnalysisDetail.btn' })}
              </MyButton>
            </li>
          </li>
        </ul>
      </div>
      <div className={styles.detailThree}>
        <div className={styles.commonTitle}>{intl.formatMessage({ id: 'RiverAnalysisDetail.label2' })}</div>
        <ul className={styles.detailThreeBox}>
          <li className={styles.detailThreeFlex}>
            <div> {intl.formatMessage({ id: 'RiverAnalysisDetail.label3' })}</div>
            <div>
              <MyButton onClick={showTimeSlider}>{intl.formatMessage({ id: 'RiverAnalysisDetail.btn1' })}</MyButton>
            </div>
          </li>
          {/* <li className={styles.detailThreeFlex}>
            <div> {intl.formatMessage({ id: 'RiverAnalysisDetail.label4' })}</div>
            <div>
              <MyButton>{intl.formatMessage({ id: 'RiverAnalysisDetail.btn2' })}</MyButton>
            </div>
          </li> */}
        </ul>
      </div>
      <div className={styles.detailBottom}>
        <Space>
          <MyButton type="primary" onClick={handleReportDownload} loading={loadingDownload}>{intl.formatMessage({ id: 'RiverAnalysisDetail.btn3' })}</MyButton>
          <MyButton type="primary" onClick={handleShpDownload} loading={loadingDownload}>{intl.formatMessage({ id: 'RiverAnalysisDetail.btn4' })}</MyButton>
        </Space>
      </div>
      {ReactDOM.createPortal(
        <div
          className={styles.legend}
          style={{
            // width: 110,
            // height: '30px',
            // lineHeight: '17px',
            // position: 'absolute',
            // zIndex: 999,
            background: '#595959',
          }}
        >
          {isLegendOpen && (
            <div
              className={styles.showpanle}
            >
              <div className={styles.showpanleTitle}>
                범례
              </div>
              <div className={styles.showpanleSubTitle}>
                수심 깊이(m)
              </div>
              <div className={styles.legendPanel}>
                <div className={styles.legendPanelLeft}>
                  <span className={styles.top}>
                    {detailObj.depMaxVal}
                  </span>
                  <span className={styles.bottom}>
                    {detailObj.depMinVal}
                  </span>
                </div>
                <div className={styles.legendPanelcolor1}>

                </div>
              </div>
              <div className={styles.showpanleSubTitle}>
                유속(m/s)
              </div>
              <div className={styles.legendPanel}>
                <div className={styles.legendPanelLeft}>
                  <span className={styles.top}>
                    {detailObj.velMaxVal}
                  </span>
                  <span className={styles.bottom}>
                    {detailObj.velMinVal}
                  </span>
                </div>
                <div className={styles.legendPanelcolor2}>

                </div>
              </div>
            </div>
          )}
          <MyButton
            style={{
              position: 'absolute',
              right: '100px',
              bottom: '110px',
              width: 110,
              height: '30px',
              lineHeight: '17px',
              zIndex: 999,
            }}
            onClick={() => {
              setIsLegendOpen(!isLegendOpen)
            }}
          >
            범례
          </MyButton>
        </div>,
        document.body
      )}
      {timeSlider && (
        <TimeSlider detailObj={detailObj} Geotiffutil={Geotiffutil} />
      )}

      <MyModelPanel
        visible={visible}
        handleClose={() => {
          setVisible(false)

        }}
        styles={{ position: 'fixed', width: '550px', top: '30px', right: '90px', zIndex: 1300, height: 'auto' }}
      >
        <div className={styles.building}>
          <div className={styles.detailTitle}>
            <div>범람 피해 건물 정보</div>
          </div>
          <div>
            위치:{buildData.length > 0 ? buildData[0].addr : ""}
          </div>
          {/* <div>면적: 0000 m^2</div> */}

          <div>
            <Table
              pagination={{
                current: pageNo,
                total: total,
                pageSize: pageSize,
                onChange: (page, pageSize) => {
                  // console.log(page, pageSize)
                  setPageNo(page)
                  setPageSize(pageSize)
                },
                size: 'small',
              }}
              dataSource={buildData}
              columns={columns}
              onRow={(record, Index) => ({
                onClick: () => handleRowClick(record)
              })}

              rowKey={""}

            ></Table>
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
