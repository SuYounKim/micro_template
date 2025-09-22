/* eslint-disable no-empty */
import React, { useState, useEffect } from 'react'
import { LeftOutlined, UploadOutlined, CaretDownOutlined, CaretUpOutlined, SearchOutlined } from '@ant-design/icons'
import { MyButton, Select, Option, Input, InputNumber, Upload, MyModelPanel, Table, LoadingModel} from '@component/ui'
import { Space, Button, message, Collapse, Slider, TimePicker, Tooltip, Empty, Modal } from 'antd'
import moment from 'moment'
import { useIntl } from 'react-intl'
import * as Cesium from '@cesiumgs/cesium-analytics'
import { CallbackProperty, Cartesian3, Color, Entity, HeightReference, PolygonHierarchy, Viewer, CustomDataSource, Cesium3DTileset, Model } from '@cesiumgs/cesium-analytics'
// import { wordtolnglat, transformCartesianToWGS84, carttowkt } from '@/utils/CartesianOrWkt/CartesianOrWkt'
import * as turf from '@turf/turf'
import { SaveOutlined, DeleteOutlined } from '@ant-design/icons'
import { getObservatory, getRainfallObservatory, uploadShpZip } from '@/services'
import Draw, { convertCoordinates, defineProj, DrawAction, DrawType, DrawEventType, wordToLngLat } from '@packages/utils'
import { UpLoadShp } from '@component/service'
import { querySpatial, uploadCsv, uploadShp, addflood, geojsonToShp, getPositionPUN, reqEditDem } from '@/services'
import ModelPanel from '@/components/ModelPanel/ModelPanel'
import { doubleArrToString } from '@/utils/common'
import { connect } from 'react-redux'
import { selectData, selectData2, selectData3 } from './data'
import riverStaticConfig from '@/public/config'
import glbModel from './kmztest1/ParkingLot.glb'
import styles from './index.less'
import WKT from 'terraformer-wkt-parser';
import { AppConfig } from '@/static/config'
import { InfoOutlined } from '@ant-design/icons'
import ObsChartPanel from './ObsChartPanel'
const { Panel } = Collapse

const PANE_KEY = '1'
const ENTITY_POLYGON = 'entityPolygon'
const ENTITY_LINE_ONE = 'entityLineOne'
const ENTITY_LINE_TWO = 'entityLineTwo'
const ENTITY_LINE_THREE = 'entityLineThree'
const ENTITY_LABEL = 'entityLabel'
const ENTITY_LABEL_TWO = 'entityLabel2'
const MULTIPLE_LINE = 'multipleLine'
const MULTIPLE_BILLBOARD = 'multipleBillboard'
const LINE_FROM_SHP = 'lineFromShp'
const PRIMARY_COLOR = 'rgba(255,213,0,0.5)'
const LINE_COLOR = 'rgba(255, 0, 0)'
const MULTI_POLYGON = 'MultiPolygon'
let drawTool: any = null
let polygonPosition: any = null
let topLinePosition: any = null
let bottomLinePosition: any = null
let lineAndBillboardArr: any = []
let startNum = 1 // max four lines so clear startNum
let intersectRiverIndex: any = []
let pickHandler: any = null
let pickHandler2: any = null
let pickBillboard: any = null
let addEntityLineFromShp: any = []
let shpFileName: any = null;
const format = 'HH:mm'
const promptTextWarning = '필수 입력 사항을 확인해주세요.'

const Index = (props: any) => {
  const { /*other mapping prps*/ dispatch, isListCallback, isFromHeight, startAdd } = props
  const intl = useIntl()
  const defaultTable: any = [
    {
      key: 1,
      hour: '00:00',
      number: null,
    },
    {
      key: 2,
      hour: '01:00',
      number: null,
    },
    {
      key: 3,
      hour: '02:00',
      number: null,
    },
  ]
  const columns = [
    {
      title: '',
      dataIndex: 'id',
      key: 'id',
      render: (text: any, record: any, index: number) => {
        return <div>{index}</div>
      },
    },
    {
      title: '분석 시간(hh:mm)',
      dataIndex: 'hour',
      key: 'hour',
      render: (text: any, record: any) => {
        return (
          <TimePicker
            onChange={(time, timeString) => {
              record.hour = timeString
            }}
            showNow={false}
            defaultValue={moment(record.hour, format)}
            format={format}
            allowClear={false}
          />
        )
      },
    },
    {
      title: '유량(cms)',
      dataIndex: 'number',
      key: 'number',
      render: (text: any, record: any) => {
        return (
          <InputNumber
            onChange={(e) => {
              record.number = e
            }}
            defaultValue={record.number}
            min={0}
          />
        )
      },
    },
  ]

  const columns2 = [
    {
      title: '제방명',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '높이',
      dataIndex: 'height',
      key: 'height',
    },
  ]

  const columns3 = [
    {
      title: '관측소명',
      dataIndex: 'obsnm',
      key: 'obsnm',
      width: 200,
    },
    {
      title: '위치',
      // dataIndex: 'bbsnnm',
      // key: 'bbsnnm',
      dataIndex: 'addr',
      key: 'addr',
    },
  ]

  const [analysisName, setAnalysisName] = useState(undefined)

  const [selectValue, setSelectValue] = useState(undefined)
  const [selectValue2, setSelectValue2] = useState(undefined)
  const [numValue, setNumValue] = useState(undefined)
  const [numValue2, setNumValue2] = useState(undefined)
  const [collapseKey, setCollapseKey] = useState([])
  const [polygonBtnStatus, setPolygonBtnStatus] = useState(false)
  const [lineBtnStatus, setLineBtnStatus] = useState(false)
  const [lineBtnStatus2, setLineBtnStatus2] = useState(false)
  const [lineBtnStatus3, setLineBtnStatus3] = useState(false)
  const [fileList, setFileList] = useState([])
  const [user, setUser] = useState<any>({})
  const [tableData, setTableData] = useState(defaultTable)
  const [tableKey, setTableKey] = useState(1)
  const [csvFile, setCsvFile] = useState([])
  const [fileListCsv, setFileListCsv] = useState([])
  const [fileListShp, setFileListShp] = useState([])
  const [tableDataHeight, setTableDataHeight] = useState([])
  const [intersectArea, setIntersectArea] = useState({}) //interrsect Area
  const [drawArea, setDrawArea] = useState(null)
  const [geom, setGeom] = useState("") //plygon goem
  const [lineCenter, setLineCenter] = useState(null) //center geojson
  const [lineGeojson31, setlineGeojson31] = useState(null)
  const [lineGeojson32, setlineGeojson32] = useState(null)
  const [lineGeojson5Arr, setlineGeojson5Arr] = useState([])
  const [address, setaddress] = useState("")
  const [area, setarea] = useState("")
  const [visible, setVisible] = useState(false); //관측소 선택 팝업
  const [ObsChartVisible, setObsChartVisible] = useState(false); //강수량 및 유량데이터 조회 팝업
  const [obsList, setObsList] = useState([]); //관측소 List
  // const [obscdInfo, setObscdInfo] = useState([]); //유량 관측소 선택 정보
  const [waterObscdInfo, setWaterObscdInfo] = useState([]); //유량 관측소 선택 정보
  const [rainObscdInfo, setRainObscdInfo] = useState([]); //관측소 선택 정보
  const [inputValue, setInputValue] = useState('') //관측소 검색
  const [csvValue, setCsvValue] = useState(''); //csv input
  const [isUploaded, setIsUploaded] = useState(false); //csv 파일 업로드 상태
  const [csvFileData, setCsvFileData] = useState([]); //OpenApi 유량 csv 파일 정보
  const [loading, setLoading] = useState(false);
  const [tableSetup,setTableSetup] = useState(false)


  useEffect(() => {
    // if (startNum > 4) {
    //   startNum = 1
    // }
  })

  useEffect(() => {
    init()
    drawTool = new Draw(window.cviewer)
    // readKmz()
    // openGlbOnline()
    // openGlbLocal()
    // onLoadTileset()
    return () => {
      drawTool && drawTool.reset()
      window.cviewer.entities.removeAll()
      setTableDataHeight([])
      setlineGeojson5Arr([])
    }
  }, [])

  useEffect(() => {
    changeTextOnMap()

  }, [isFromHeight, startAdd])

 
  const handleGetObsList = async () => {
    try {
      const res = await getObservatory();
      // console.log(res);
      if (!res.code) {
        // console.log(res.content);
        const filteredObs = res.content.filter((obs: { obsnm: string }) => obs.obsnm.toLowerCase().includes(inputValue.toLowerCase()));
        setObsList(filteredObs);
        // setObsList(res.content);
      }
    } catch (error) {
      message.warning('handleGetObsList error');
    }
  };

  // DMS(도-분-초) 형태의 문자열을 십진수로 변환하는 함수
  function convertDMSToDecimal(dmsStr) {
    const [degrees, minutes, seconds] = dmsStr.split("-").map(Number);
    return degrees + minutes / 60 + seconds / 3600;
  }

  // 유량 관측소와 강수량 관측소 사이의 거리를 계산하는 함수 (Haversine 공식 활용)
  function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
    const R = 6371; // 지구 반지름 (km)
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; // 거리 (km)
    return distance;
  }

  function deg2rad(deg) {
    return deg * (Math.PI / 180);
  }

  // 가장 가까운 강수량 관측소를 찾는 함수
  async function findClosestRainfallObservatory(record: { lat: any; lon: any }) {
    try {
      const rainObsList = await getRainfallObservatory(); // 강수량 관측소 목록 조회 API 호출
      let closestDistance = Number.MAX_VALUE;
      let closestRainObs = null;
      rainObsList.content.forEach((rainObs: { lat: any; lon: any }) => {
        const recordLat = convertDMSToDecimal(record.lat);
        const recordLon = convertDMSToDecimal(record.lon);
        const rainObsLat = convertDMSToDecimal(rainObs.lat);
        const rainObsLon = convertDMSToDecimal(rainObs.lon);
        const distance = getDistanceFromLatLonInKm(
          recordLat,
          recordLon,
          rainObsLat,
          rainObsLon
        );
        if (distance < closestDistance) {
          closestDistance = distance;
          closestRainObs = rainObs;
        }
      });
      return closestRainObs;
    } catch (error) {
      message.warning('Error finding closest rainfall observatory error');
      return null;
    }
  }

  // 관측소 검색
  const onSearch = () => {
    // console.log(inputValue, "inputValue");
    handleGetObsList().then(() => {
      setVisible(true);
    });
  };
  const inputChange = (e: any) => {
    setInputValue(e.target.value)
  }

  // 관측소 선택 
  const handleObsClick = async (record: any) => {
    setVisible(false)
    setObsChartVisible(true)
    setWaterObscdInfo(record)
    findClosestRainfallObservatory(record)

    // 가장 가까운 강수량 관측소 조회 및 상태 업데이트
    const closestRainObs = await findClosestRainfallObservatory(record);
    if (closestRainObs) {
      setRainObscdInfo(closestRainObs);
      // console.log('강수량 관측소 : ' + JSON.stringify(closestRainObs))
      // console.log('유량 관측소 : ' + JSON.stringify(record))
    }
  }

  const changeTextOnMap = () => {
    if (isFromHeight && startAdd) {
      let id = `${MULTIPLE_BILLBOARD}-${startAdd}`
      let find = lineAndBillboardArr.find((item: any) => item._id === id)
      if (find) {
        find.label.text = `제방선${startAdd}(${isFromHeight}m)`
        find.label.customHeight = isFromHeight
        showTable()
      }
    } else {
      let id = `${MULTIPLE_BILLBOARD}-${startAdd}`
      let find = lineAndBillboardArr.find((item: any) => item._id === id)
      if (find) {
        find.label.text = `제방선${startAdd}`
      }
    }
  }

  const init = () => {
    setUser(JSON.parse(sessionStorage.getItem('userInfo') || '{}'))
  }

  const readKmz = () => {
    const url = './kmztest1/test.kmz' // multilevel simple
    let options = {
      camera: window.cviewer.scene.camera,
      canvas: window.cviewer.scene.canvas,
      clampToGround: true,
    }
    window.cviewer.dataSources.add(Cesium.KmlDataSource.load(url, options)).then(function (dataSource) {
      window.cviewer.clock.shouldAnimate = false
    })
  }

  

 

  const renderCollapse = () => {
    return (
      <div className={styles.collapseBox}>
        <div>{intl.formatMessage({ id: 'RiverAnalysisAdd.label4' })}</div>
        <div>{collapseKey.length > 0 && collapseKey.includes(PANE_KEY) ? <CaretDownOutlined style={{ fontSize: '26px', color: '#ffc000' }} /> : <CaretUpOutlined style={{ fontSize: '26px', }} />}</div>
      </div>
    )
  }

  const handleClearAll = () => {
    window.cviewer.entities.removeAll()
    if (drawTool) {
      drawTool.reset()
    }
    setAnalysisName(undefined)
    polygonPosition = null
    setPolygonBtnStatus(false)

    topLinePosition = null
    setLineBtnStatus(false)

    bottomLinePosition = null
    setLineBtnStatus2(false)

    setTableData(defaultTable)
    setTableKey(tableKey + 1)
    setFileListCsv([])
    setFileListShp([])

    setLineBtnStatus3(false)
    addEntityLineFromShp.forEach((item: any) => {
      window.cviewer.entities.remove(item)
    })
    addEntityLineFromShp = []
    setTableDataHeight([])
    startNum = 1

    lineAndBillboardArr.forEach((item: any) => {
      window.cviewer.entities.remove(item)
    })
    lineAndBillboardArr = []
    pickHandler && pickHandler.destroy()

    props.modal3Visible(false)

    setSelectValue(undefined)
    setSelectValue2(undefined)
    console.log('values3변경')
    setNumValue(undefined)
    setNumValue2(undefined)
  }
  const handleAnalysis = async () => {
    // check required
    if (!analysisName) {
      message.warning(promptTextWarning)
      return
    }
    if (!intersectArea) {
      message.warning(promptTextWarning)
      return
    }


    if (!lineGeojson31) {
      message.warning(promptTextWarning)
      return
    }
    if (!lineGeojson32) {
      message.warning(promptTextWarning)
      return
    }
    if (!(fileListCsv && fileListCsv.length > 0)) {
      message.warning(promptTextWarning)
      return
    }

    let folder = new Date().getTime()
    let geomFile = await geojsonToShp({
      path: AppConfig.geojsonToShpUrl + folder,
      name: "area.shp",//
      geojson: drawArea,
    })
    if (geomFile.code != 200) {
      return false
    }

    let brkLineFile = await geojsonToShp({
      path: AppConfig.geojsonToShpUrl + folder,
      name: "breaklines.shp",//
      geojson: intersectArea,
    })
    //  console.log(lineGeojson31, lineGeojson32)
    lineGeojson31.properties.type = "HIGH"
    lineGeojson32.properties.type = "LOW"
    let BoundaryCollection: any = {
      "type": "FeatureCollection",
      "features": [lineGeojson31, lineGeojson32],
    }
    let riverBoundarys = [{
      type: "HIGH",
      lineGeom: "",//WKT.convert(lineGeojson31)
    }, {
      type: "LOW",
      lineGeom: "",//WKT.convert(lineGeojson32)
    }]


    let riverBoundaryFile = await geojsonToShp({
      path: AppConfig.geojsonToShpUrl + folder,
      name: "boundary.shp",//
      geojson: BoundaryCollection,
    })
    let leveeLine: any = {
      "type": "FeatureCollection",
      "features": [],
    }
    let riverLeveeLines: any = []
    lineGeojson5Arr.map((item, index) => {
      if (tableDataHeight[index].name){
        item.properties.name = tableDataHeight[index].name
        //제방의 높이를 숫자값만 저장
        const heightValue = parseFloat(tableDataHeight[index].height);
        //제방의 높이를 정수를 입력하더라도 소수값으로 저장
        item.properties.height = Number.isInteger(heightValue) ? heightValue.toFixed(1) : parseFloat(tableDataHeight[index].height).toFixed(1);
        leveeLine.features.push(item)
        riverLeveeLines.push({
          name: tableDataHeight[index].name,
          height: tableDataHeight[index].height,
          lineGeom: "",//WKT.convert(item),
        })
      }
    })
    let leveeLineFile = await geojsonToShp({
      path: AppConfig.geojsonToShpUrl + folder,
      name: "levee.shp",//
      geojson: leveeLine,
    })
        
    let leveeLineFilePath = ''; // leveeLineFile의 path를 저장할 변수
    let leveeLineFileNm = ''; // leveeLineFile의 name을 저장할 변수
    
    // leveeLineFile이 존재할 경우에만 변수에 값을 할당
    if (leveeLineFile.code == 200) {
      leveeLineFilePath = leveeLineFile.data.path;
      leveeLineFileNm = leveeLineFile.data.name;
    }

    const formData1 = new FormData();
    formData1.append('multipartFile', fileListCsv[0]);
    formData1.append('name', fileListCsv[0].name);
    formData1.append('path', AppConfig.geojsonToShpUrl + folder);
    let csvfile = await uploadCsv(formData1)

    let graphFilePath = ""
    let graphFileNm = ""
    if (csvfile.code == 200) {
      graphFilePath = AppConfig.geojsonToShpUrl + folder
      graphFileNm = fileListCsv[0].name
    }

    let shpFilePath = "";
    let shpFileNm = "";

    if (fileListShp && fileListShp.length > 0) {
      const formData2 = new FormData();
      formData2.append('multipartFile', fileListShp[0]);
      formData2.append('name', fileListShp[0].name);
      formData2.append('path', AppConfig.geojsonToShpUrl + folder);
      let shpfile = await uploadShp(formData2)

      if (shpfile.code == 200) {
        shpFilePath = shpfile.data.path;
        shpFileNm = shpfile.data.name;
      }
    }

    let parm = {
      userId: user.account,
      simulNm: analysisName,
      geom: geom,
      address: address,
      area: area,
      geomFilePath: geomFile.data.path,
      geomFileNm: geomFile.data.name,
      graphFilePath: graphFilePath,
      graphFileNm: graphFileNm,
      brkLineFilePath: shpFilePath,
      brkLineFileNm: shpFileNm,
      leveeLineFilePath: leveeLineFilePath,
      leveeLineFileNm: leveeLineFileNm,
      riverBoundaryFilePath: riverBoundaryFile.data.path,
      riverBoundaryFileNm: riverBoundaryFile.data.name,
      rghnsCffcnt: selectValue == "manual" ? numValue : selectValue,
      frctnSlpe: selectValue2,
      cmptnIntvl: numValue2,
      riverBoundarys: riverBoundarys,
      riverLeveeLines: riverLeveeLines,
    }

    // console.log("parm0", parm)
    let floodFile = await addflood(parm)
    if (floodFile.code == 200) {
      setLoading(true);

      // 제방설정 시 지형편집 분석 서버 api 호출
      if (leveeLineFile.code == 200 && floodFile.code == 200) {
        const parmEditDem = {
          simulId: floodFile.data.simulId,
          leveeLineFilePath: floodFile.data.leveeLineFilePath,
          leveeLineFileNm: floodFile.data.leveeLineFileNm,
          formData: floodFile.data.rangeFiles,
        }
        let retEditDem = await reqEditDem(parmEditDem);
        console.log('retEditDem=', retEditDem);
      }
    }
    setTimeout(() => {
      setLoading(false)
      isListCallback(true)
    }, 3000)
  }

  const polygonDraw = async () => {
    let action: DrawAction = drawTool.create(DrawType.Polygon, {
      useDefaultEntity: true,
    })
    action.on(DrawEventType.VertexAdd, (evt: any) => { })

    action.on(DrawEventType.Complete, (evt: any) => {
      // console.log('evt', evt)
      action.clearEntity()
      window.cviewer.entities.getById(ENTITY_POLYGON) && window.cviewer.entities.remove(window.cviewer.entities.getById(ENTITY_POLYGON))
      evt.push(evt[0])
      let lnglatArr = wordToLngLat(window.cviewer, evt)
      let handleLngLatArr = lnglatArr.map((item: any) => {
        return [item[0], item[1]]
      })
      let polygon = turf.polygon([lnglatArr]);

      let areanew = turf.area(polygon);
      setarea(areanew.toString())
      getPositionPUN({ lng: lnglatArr[0][0], lat: lnglatArr[0][1] }).then(res => {

        if (
          res.data &&
          res.data.returnCode === '200' &&
          res.data.contents &&
          res.data.contents.result &&
          res.data.contents.result.jusoList &&
          res.data.contents.result.jusoList.jusoList &&
          res.data.contents.result.jusoList.jusoList.jibunAddr
        ) {
          setaddress(res.data.contents.result.jusoList.jusoList.jibunAddr)
        }

      })
      let wgs5179Arr: any = []
      defineProj('EPSG:5179', '+proj=tmerc +lat_0=38 +lon_0=127.5 +k=0.9996 +x_0=1000000 +y_0=2000000 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs ')
      lnglatArr.map((item: any) => {
        let wgs84Coordinates = convertCoordinates('EPSG:4326', 'EPSG:5179', item)
        wgs5179Arr.push([wgs84Coordinates.x, wgs84Coordinates.y])
      })
      // console.log(123456, wgs5179Arr, handleLngLatArr)
      handleSpatial(wgs5179Arr, [handleLngLatArr])
      let addEntity = new Entity({
        id: ENTITY_POLYGON,
        polygon: {
          hierarchy: new CallbackProperty(() => {
            let arrPoint = new PolygonHierarchy(evt)
            return arrPoint
          }, false),
          heightReference: HeightReference.CLAMP_TO_GROUND,
          material: Color.fromCssColorString(PRIMARY_COLOR),
        },
      })
      window.cviewer.entities.add(addEntity)
      polygonPosition = evt
      setPolygonBtnStatus(true)

      // 면적이 0.1km2 보다 작거나 5km2보다 크면 알림 표시 후 다시 그리기
      if (areanew < 100000 || areanew >= (5*1000*1000)) {
        Modal.confirm({
          title: '하천범람 영역 면적 안내',
          content: `하천범람 분석 영역의 면적은 0.1km²보다 크고 5km² 보다 작아야 합니다.\n현재 면적은 ${(areanew/1000000).toFixed(3)}km² 입니다.`,
          okCancel: false,
          onOk() {polygonClear()},
        });
      }
    })
  }
  const polygonCenterLine = (id: string) => {
    let action: DrawAction = drawTool.create(DrawType.Polyline, {
      useDefaultEntity: true,
    })
    action.on(DrawEventType.VertexAdd, () => { })
    action.on(DrawEventType.Complete, (evt: any) => {
      // console.log('evt', evt)
      action.clearEntity()
      window.cviewer.entities.getById(id) && window.cviewer.entities.remove(window.cviewer.entities.getById(id))
      let res = wordToLngLat(window.cviewer, evt)
      let lineGeojsoncurr = turf.lineString(res)
      setLineCenter(lineGeojsoncurr)
      let centerPoint = turf.centerOfMass(turf.lineString(res))
      let centerPointArr = centerPoint.geometry.coordinates
      let centerPointArr2 = Cesium.Cartesian3.fromDegrees(centerPointArr[0], centerPointArr[1])
      let addEntityLine = new Entity({
        id,
        position: centerPointArr2,
        polyline: {
          positions: evt,
          width: 5,
          material: Color.fromCssColorString("#e4393c"),
          clampToGround: true,
        },
        label: {
          text: "하천 중심선",
          font: '14px',
          fillColor: Color.fromCssColorString('#5e82c3'),
          showBackground: true,
          backgroundColor: Color.fromCssColorString('#D4D2CE'),
          backgroundPadding: new Cesium.Cartesian2(20, 8),
          pixelOffset: new Cartesian3(0, -20, 0),
          heightReference: HeightReference.CLAMP_TO_GROUND, // CLAMP_TO_GROUND, RELATIVE_TO_GROUND, or NONE
        },
      })
      window.cviewer.entities.add(addEntityLine)
      //  evt is Cartesian coordinate system, need to convert to longitude and latitude coordinate system, and then find the center point
    })
  }
  const polygonClear = () => {
    window.cviewer.entities.remove(window.cviewer.entities.getById(ENTITY_POLYGON))
    window.cviewer.entities.remove(window.cviewer.entities.getById("cetenPlyline"))
    if (intersectRiverIndex.length > 0) {
      // clear the previous intersect polygon
      for (let i = 0; i < intersectRiverIndex.length; i++) {
        let id = `${MULTI_POLYGON}-${i}`
        let entity = window.cviewer.entities.getById(id)
        if (entity) {
          window.cviewer.entities.remove(entity)
          i--
        }
      }
    }
    setPolygonBtnStatus(false)
  }

  const handleSpatial = async (wgs5179Arr: any, polygonArr: any) => {
    const res = doubleArrToString(wgs5179Arr)
    // console.log(222, res)
    if (res && res.length > 0) {
      const spatialRes = await querySpatial(res) // find all rivers that intersect with the polygon
      // console.log(333, spatialRes)
      if (spatialRes.totalFeatures > 0 && spatialRes.features.length > 0) {
        let polygon1: any = turf.polygon(polygonArr)
        let arr: any = []
        let allRiverArr: any = []
        if (allRiverArr.length > 0) {
          allRiverArr = []
        }
        if (intersectRiverIndex.length > 0) {
          // clear the previous intersect polygon
          for (let i = 0; i < intersectRiverIndex.length; i++) {
            let id = `${MULTI_POLYGON}-${i}`
            let entity = window.cviewer.entities.getById(id)
            if (entity) {
              window.cviewer.entities.remove(entity)
              i--
            }
          }
        }
        let intersectCollection: any = {
          "type": "FeatureCollection",
          "features": [],
        }
        spatialRes.features.map((item: any, index: number) => {
          let arr2 = item.geometry.coordinates[0][0]
          let arr4 = item.geometry.coordinates[0]
          let arr3 = arr2.map((item2: any) => {
            let lnglat = Cesium.Cartesian3.fromDegrees(item2[0], item2[1])
            arr.push(lnglat)
            return lnglat
          })
          allRiverArr.push(item)
          intersectRiverIndex.push(index)
          let addEntity = new Entity({
            id: `${MULTI_POLYGON}-${index}`,
            polygon: {
              hierarchy: new CallbackProperty(() => {
                let arrPoint = new PolygonHierarchy(arr3)
                return arrPoint
              }, false),
              heightReference: HeightReference.CLAMP_TO_GROUND,
              material: Color.fromCssColorString('rgba(31, 41, 234, 1)')// Color.fromCssColorString('rgba(31, 41, 234, 1)'),
            },
          })
          window.cviewer.entities.add(addEntity)
          let polygon4 = turf.polygon(arr4)
          let intersection = turf.intersect(polygon1, polygon4) // intersect's polygon

          intersectCollection.features.push(intersection)
          //  console.log("intersectCollection", intersectCollection)
        })
        //  console.log("intersectCollection1111", intersectCollection)
        // console.log(444, polygon1)
        let geomstr = WKT.convert(polygon1.geometry)
        polygon1.properties.name = randomString(8)
        setDrawArea({
          "type": "FeatureCollection",
          "features": [polygon1],
        })
        // console.log(555, geomstr.replace("POLYGON ", "MULTIPOLYGON(") + ")")
        setGeom(geomstr.replace("POLYGON ", "MULTIPOLYGON(") + ")")
        setIntersectArea(intersectCollection)
        // setParamsByInterface({...paramsByInterface, intersectCollection})
      }
    }
  }
  const randomString = (e: number) => {
    e = e || 32;
    let t = "ABCDEFGHJKMNPQRSTWXYZabcdefhijkmnprstwxyz",
      a = t.length,
      n = "";
    for (let i = 0; i < e; i++) n += t.charAt(Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/2**32 * a));
    return n
  }
  const lineDraw = (id: string) => {
    let action: DrawAction = drawTool.create(DrawType.Polyline, {
      useDefaultEntity: true,
    })
    action.on(DrawEventType.VertexAdd, () => { })
    action.on(DrawEventType.Complete, (evt: any) => {
      // console.log('evt', evt)
      action.clearEntity()
      window.cviewer.entities.getById(id) && window.cviewer.entities.remove(window.cviewer.entities.getById(id))
      if (id === ENTITY_LINE_ONE) {
        if (window.cviewer.entities.getById(ENTITY_LABEL)) {
          window.cviewer.entities.remove(window.cviewer.entities.getById(ENTITY_LABEL))
        }
      }
      if (id === ENTITY_LINE_TWO) {
        if (window.cviewer.entities.getById(ENTITY_LABEL_TWO)) {
          window.cviewer.entities.remove(window.cviewer.entities.getById(ENTITY_LABEL_TWO))
        }
      }
      if (id === ENTITY_LINE_THREE) {
      }
      let addEntityLine = new Entity({
        id,
        polyline: {
          positions: evt,
          width: 5,
          material: Color.fromCssColorString(LINE_COLOR),
          clampToGround: true,
          zIndex: 9999,
        },
      })
      //  evt is Cartesian coordinate system, need to convert to longitude and latitude coordinate system, and then find the center point
      let res = wordToLngLat(window.cviewer, evt)
      const windowCoordinates = evt.map((item: any) => {
        let lnglat = Cesium.SceneTransforms.wgs84ToWindowCoordinates(window.cviewer.scene, item)
        return lnglat
      })

      let centerPoint = turf.centerOfMass(turf.lineString(res))
      let centerPointArr = centerPoint.geometry.coordinates
      //   centerPointArr to Cartesian coordinate system
      let centerPointArr2 = Cesium.Cartesian3.fromDegrees(centerPointArr[0], centerPointArr[1])
      let addEntityLabel = null
      if (id === ENTITY_LINE_ONE) {
        addEntityLabel = new Entity({
          id: ENTITY_LABEL,
          position: centerPointArr2,
          label: {
            text: intl.formatMessage({ id: 'RiverAnalysisAdd.label5' }),
            font: '14px',
            fillColor: Color.fromCssColorString('#5e82c3'),
            showBackground: true,
            backgroundColor: Color.fromCssColorString('#D4D2CE'),
            backgroundPadding: new Cesium.Cartesian2(20, 8),
            pixelOffset: new Cartesian3(0, -20, 0),
            heightReference: HeightReference.CLAMP_TO_GROUND, // CLAMP_TO_GROUND, RELATIVE_TO_GROUND, or NONE
          },
        })
        window.cviewer.entities.add(addEntityLabel)
        window.cviewer.entities.add(addEntityLine)
        topLinePosition = evt
        let res = wordToLngLat(window.cviewer, evt)
        // console.log("res", res)
        let lineGeojsoncurr = turf.lineString(res)
        setlineGeojson31(lineGeojsoncurr)
      } else if (id === ENTITY_LINE_TWO) {
        addEntityLabel = new Entity({
          id: ENTITY_LABEL_TWO,
          position: centerPointArr2,
          label: {
            text: intl.formatMessage({ id: 'RiverAnalysisAdd.label6' }),
            font: '14px',
            fillColor: Color.fromCssColorString('#c00000'),
            showBackground: true,
            backgroundColor: Color.fromCssColorString('#D4D2CE'),
            backgroundPadding: new Cesium.Cartesian2(20, 8),
            pixelOffset: new Cartesian3(0, -20, 0),
            heightReference: HeightReference.CLAMP_TO_GROUND, // CLAMP_TO_GROUND, RELATIVE_TO_GROUND, or NONE
          },
        })
        window.cviewer.entities.add(addEntityLabel)
        window.cviewer.entities.add(addEntityLine)
        bottomLinePosition = evt
        let res = wordToLngLat(window.cviewer, evt)
        let lineGeojsoncurr = turf.lineString(res)
        setlineGeojson32(lineGeojsoncurr)

      } else if (id === ENTITY_LINE_THREE) {
        // max draw 4 lines
        if (lineAndBillboardArr.length > 6) {
          message.warning('최대로 4개까지 가능')
          return
        }
        let multipleLineEntity = new Cesium.Entity({
          id: `${MULTIPLE_LINE}-${startNum}`,
          polyline: {
            positions: new Cesium.CallbackProperty(() => {
              return evt
            }, false),
            width: 5,
            material: Color.fromCssColorString('#2f5597'),
            clampToGround: true,
          },
        })
        let _labelEntity = new Cesium.Entity({
          position: centerPointArr2,
          id: `${MULTIPLE_BILLBOARD}-${startNum}`,
          point: {
            pixelSize: 5,
            outlineColor: Cesium.Color.YELLOW,
            outlineWidth: 3,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            show: false,
          },
          label: {
            text: `제방선${startNum}`,
            show: true,
            showBackground: true,
            font: '14px monospace',
            fillColor: Cesium.Color.YELLOW,
            horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            pixelOffset: new Cesium.Cartesian2(-20, -40), //left top
            heightReference: HeightReference.CLAMP_TO_GROUND,
          },
          billboard: {
            image: './images/close.png',
            show: true, // default
            pixelOffset: new Cesium.Cartesian2(-40, -35), // default: (0, 0)
            eyeOffset: new Cesium.Cartesian3(0.0, 0.0, 0.0), // default
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER, // default
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM, // default: CENTER
            alignedAxis: Cesium.Cartesian3.ZERO, // default
            width: 30, // default: undefined
            height: 30, // default: undefined
            heightReference: HeightReference.CLAMP_TO_GROUND,
          },
        })
        let res = wordToLngLat(window.cviewer, evt)
        let lineGeojsoncurr = turf.lineString(res)
        let newlineGeojson5Arr = [...lineGeojson5Arr]
        newlineGeojson5Arr.push(lineGeojsoncurr)
        setlineGeojson5Arr(newlineGeojson5Arr)
        showTable()
        pickHandler = new Cesium.ScreenSpaceEventHandler(window.cviewer.scene.canvas)

        pickHandler.setInputAction((movement: any) => {

          let pick = window.cviewer.scene.pick(movement.position)

          if (pick && pick.primitive && pick.primitive instanceof Cesium.Billboard) {
            let id = pick?.id?._id || ''
            let idLine = ''
            let index = id.indexOf(MULTIPLE_BILLBOARD)
            // console.log(id,'id')//id = billboard

            if (index !== -1) {
              idLine = id.slice(0, index) + MULTIPLE_LINE + id.slice(index + MULTIPLE_BILLBOARD.length)
            }

            if (lineAndBillboardArr.length > 0) {
              for (let i = 0; i < lineAndBillboardArr.length; i++) {
                let item = lineAndBillboardArr[i]
                if (item.id === id) {
                  // arr.push(item)
                  window.cviewer.entities.remove(item)
                  lineAndBillboardArr.splice(i, 1)
                  let newlineGeojson5Arr = [...lineGeojson5Arr]
                  newlineGeojson5Arr.splice(i, 1)
                  setlineGeojson5Arr(newlineGeojson5Arr)
                  setTableDataHeight(newlineGeojson5Arr)
                  i--
                  break
                }
                if (idLine && item.id === idLine) {
                  // arr.push(item)
                  window.cviewer.entities.remove(item)
                  lineAndBillboardArr.splice(i, 1)
                  let newlineGeojson5Arr = [...lineGeojson5Arr]
                  newlineGeojson5Arr.splice(i, 1)

                  setlineGeojson5Arr(newlineGeojson5Arr)

                  if(lineAndBillboardArr.length==1){
                    // setTableDataHeight([])
                    window.cviewer.entities.removeAll()
                    // newlineGeojson5Arr=[]

                    setTableSetup(true)
                  }
                    setTableDataHeight(newlineGeojson5Arr)
                  i--
                  break
                }
              }
              showTable()
            }
          } else {
          }
        }, Cesium.ScreenSpaceEventType.LEFT_CLICK)

        pickHandler.setInputAction((movement: any) => {
          let pick = window.cviewer.scene.pick(movement.endPosition)
          if (pick && pick.primitive && pick.primitive instanceof Cesium.Billboard && pick.id.billboard) {
            pick.id.billboard.image.setValue('./images/closefill.png')
            pickBillboard = pick.id.billboard.image
            if (Cesium.defined(pickBillboard)) {
              window.cviewer._container.style.cursor = 'pointer'
            }
          } else {
            if (pickBillboard) {
              pickBillboard.setValue('./images/close.png')
              pickBillboard = null
            }
            window.cviewer._container.style.cursor = 'default'
          }
        }, Cesium.ScreenSpaceEventType.MOUSE_MOVE)

        window.cviewer.entities.add(multipleLineEntity)
        window.cviewer.entities.add(_labelEntity)
        lineAndBillboardArr.push(multipleLineEntity)
        lineAndBillboardArr.push(_labelEntity)
        props.drawLineCallback(true, windowCoordinates, startNum, multipleLineEntity, _labelEntity)
        startNum++
      }
      handleIsLineBtnStatus(id, true)
    })
  }
  useEffect(()=>{
    if(tableSetup===true){
      setTableDataHeight([])
      // lineDrawDel(ENTITY_LINE_THREE)
      lineAndBillboardArr = []
      startNum = 1
      setTableSetup(false)
    }
  },[tableSetup])
  useEffect(()=>{
    console.log(tableDataHeight,'tableDataHeight1122333')
  },  [tableDataHeight])
  const lineDrawDel = (id: string) => {
    console.log(id,'id')
    window.cviewer.entities.remove(window.cviewer.entities.getById(id))
    if (id === ENTITY_LINE_ONE) {
      if (window.cviewer.entities.getById(ENTITY_LABEL)) {
        window.cviewer.entities.remove(window.cviewer.entities.getById(ENTITY_LABEL))
      console.log('Entity_Line_one')
      }
    }
    if (id === ENTITY_LINE_TWO) {
      if (window.cviewer.entities.getById(ENTITY_LABEL_TWO)) {
        window.cviewer.entities.remove(window.cviewer.entities.getById(ENTITY_LABEL_TWO))
        console.log('Entity_Line_TWO')
      }
    }
    if (id === ENTITY_LINE_THREE) {
      if (lineAndBillboardArr.length > 0) {
        lineAndBillboardArr.forEach((item: any) => {
          window.cviewer.entities.remove(item)
        })
        console.log('Entity_Line_THREE')
        // setTableDataHeight([])
        setTableDataHeight([])
        lineAndBillboardArr = []
        startNum = 1
      }
    }
    handleIsLineBtnStatus(id, false)
  }

  const handleIsLineBtnStatus = (id: string, lineBtnStatus: boolean) => {
    if (id === ENTITY_LINE_ONE) {
      setLineBtnStatus(lineBtnStatus)
    } else if (id === ENTITY_LINE_TWO) {
      setLineBtnStatus2(lineBtnStatus)
    } else if (id === ENTITY_LINE_THREE) {
      setLineBtnStatus3(lineBtnStatus)
    }
  }

  const onRemove = (file: any) => {
    setFileList([])
  }

  const SHPInfo = (info: { features: any[] }) => {
    let pointArr: any[] = []
    let direction: any[] = []
    info.features.map((item: { geometry: { coordinates: any[][][] } }) => {
      direction = [
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'Polygon',
            coordinates: item.geometry.coordinates[0],
          },
        },
      ]
      item.geometry.coordinates[0][0].map((child: any[]) => {
        pointArr.push(child[0])
        pointArr.push(child[1])
      })
    })
    let addEntity = new Cesium.Entity({
      polygon: {
        hierarchy: new Cesium.PolygonHierarchy(Cesium.Cartesian3.fromDegreesArray(pointArr)),
        material: Cesium.Color.RED.withAlpha(0.5),
      },
    })
    // view.entities.add(addEntity)
    // view.flyTo(addEntity);
  }

  const uploadPropsCsv = {
    name: 'file',
    headers: {
      authorization: '',
    },
    accept: '.csv',
    data: {
      userAccount:'devonpoom4',
    },
    showUploadList: true,
    maxCount: 1,
    beforeUpload(file: any) {
      // console.log(file)

      // read csv file...
      const reader = new FileReader();
      reader.onload = e => {
        // console.log('onload=', e.target.result);
        const multiLine = e.target.result.toString().split('\r\n');
        const tableContents:any = [];
        multiLine.map((line: string, index: number) => {
          const items = line.split(',');
          const item = {
            key: index,
            hour: items[0],
            number: items[1]
          }
          if (items[0] != '') tableContents.push(item);
        });
        // console.log('tableContents=', tableContents);
      };
      reader.readAsText(file);

      setFileListCsv([file])
      return false
    },
    fileList: fileListCsv,
    async onChange(info: any) {
      const { status } = info.file
      const { file } = info

      if (status !== 'uploading') {
      }
      if (status === 'done') {
        if (file?.response?.code === 200) {
          message.success(file?.response?.msg || '')
          setCsvFile(file?.response?.data || [])
        }
      } else if (status === 'error') {
        message.error(`${info.file.name} file upload failed.`)
      }
    },
  }

  const beforeUpload = (file: any) => {
    const isZip = file.type === 'application/x-zip-compressed' || file.type === 'application/zip'
    if (!isZip) {
      message.error(`${file.name} ZIP 파일이 아닙니다`)
    } else {
      shpFileName = file.name;
      const formData = new FormData()
      formData.append('file', file)
      formData.append('userAccount', user.account)
      setFileList([file])
      uploadShpZip(formData).then((response) => {

        const len2 = addEntityLineFromShp.length
        if (addEntityLineFromShp && addEntityLineFromShp.length > 0) {
          for (let i = 0; i < len2; i++) {
            const id = `${LINE_FROM_SHP}-${i}`
            const entity = window.cviewer.entities.getById(id)
            if (entity) {
              window.cviewer.entities.remove(entity)
              i--
            }
          }
        }
        let featuresArr = response.data.features
        featuresArr.map((featuresItem: any, index: number) => {
          if (featuresItem.geometry.type === 'MultiLineString') {
            let linePosition: any = []
            let arr: any = []
            if (featuresItem.geometry.coordinates.length > 0) {
              const len = featuresItem.geometry.coordinates.length


              featuresItem.geometry.coordinates.map((item: any) => {
                arr = item.map((child: any) => {
                  let lnglat = Cesium.Cartesian3.fromDegrees(child[0], child[1])
                  linePosition.push(lnglat)
                  return lnglat
                })
                if (arr.length > 0) {
                  let addEntityLine = new Entity({
                    id: `${LINE_FROM_SHP}-${index}`,
                    polyline: {
                      positions: arr,
                      width: 5,
                      clampToGround: true,
                      material: Color.fromCssColorString('#2f5597'),
                    },
                  })
                  addEntityLineFromShp.push(addEntityLine)
                  // window.cviewer.flyTo(addEntityLine)
                  window.cviewer.entities.add(addEntityLine)
                }
              })
            }
          } else {
            message.warning('정확한 선 shp 데이터를 업로드하십시오!')
          }
        })

      })
    }
  }

  const uploadPropsShp = {
    name: 'file',
    // action: 'https://www.mocky.io/v2/5cc8019d300000980a055e76',
    // headers: {
    //   authorization: 'authorization-text',
    // },
    accept: '.zip',
    showUploadList: true,
    onChange(info: any) {
      if (info.file.status !== 'uploading') {
      }
      if (info.file.status === 'done') {
        if (info.file.response.code === 200) {
          message.success(info.file.response.msg || `${info.file.name} file uploaded successfully`)
        }
      } else if (info.file.status === 'error') {
        message.error(`${info.file.name} file upload failed.`)
      }
    },
    beforeUpload(file: any) {
      // console.log(file)

      setFileListShp([file])
      return false
    },
    fileList: fileListShp,
    onRemove,
    // beforeUpload,
  }

  const scrollToBottom = () => {
    const dom = document.getElementsByClassName('riverAnalysis-table-tbody')
    if (dom.length > 0) {
      setTimeout(() => {
        dom[0].scrollIntoView({ behavior: 'smooth', block: 'end' })
      }, 0)
    }
  }

  const showTable = () => {
    if (lineAndBillboardArr && lineAndBillboardArr.length === 0) return
    if (lineAndBillboardArr.length > 0) {
      let arr = lineAndBillboardArr.filter((item: any) => item.id.indexOf(MULTIPLE_BILLBOARD) !== -1)
      if(tableSetup === true){
        console.log('setUp 정보')
        setTableDataHeight([])
        setTableSetup(false)
      }else{
        if (arr.length > 0) {
          let tableArr: any = []
          arr.forEach((item: any) => {
            console.log(item,'item')
            const item2 = item.label.text?._value.split('(')
            let obj = {
              name: item2[0],
              height: item2[1].split(')')[0],
            }
            console.log(obj,'obj')
            tableArr.push(obj)
          })
          console.log(tableArr,'tableArr')
          setTableDataHeight(tableArr)
        }
        
        }
        
    }
  }

  const handleReturn = () => {
    isListCallback(true)
  }

  const selectChange = (value: any) => {
    setSelectValue(value)
  }

  const selectChange2 = (value: any) => {
    setSelectValue2(value)
  }

  const onNumValueChange = (value: any) => {
    console.log('values1변경')
    setNumValue(value)
  }

  const onNumValueChange2 = (value: any) => {
    setNumValue2(value)
    console.log('values2변경')
  }

  const handleAnalysisClick = () => {
      setCsvValue('ChartData.csv');
      setCsvFileData(csvFileData)
    
  };

  // 유량 정보 조회 - 저장
  const handleSave = async () => {
    if (!csvValue) {
      message.warning('유량 정보 조회 후 저장 가능합니다.')
      return;
    } else {
      setFileListCsv([csvFileData])
      setObsChartVisible(false); 
      message.warning('유량 정보 파일이 저장되었습니다.')
    }
  };

  // 유량 정보 조회 - 삭제
  const handleDelete = () => {
    setCsvValue('');
    setIsUploaded(false);
    setFileListCsv([]);
    setObsChartVisible(true); 
  };


  return (
    <div className={styles.addBox}>
      <div className={styles.addBoxTitle}>
        <div className={styles.leftIcon}>
          <LeftOutlined onClick={handleReturn} />
        </div>
        <div className={styles.title}>
          {intl.formatMessage({ id: 'RiverAnalysisAdd.title' })}
        </div>
        <div></div>
      </div>
      <div className={styles.addBoxZero}>
        <div className={styles.commonTitle0}>
          <span>{intl.formatMessage({ id: 'RiverAnalysisAdd.label0' })}</span>
          <span className={styles.commonMust}>*</span>
        </div>
        <div className={styles.addBoxZeroRight}>
          <Input onChange={(e: any) => setAnalysisName(e.target.value)} value={analysisName} maxLength={100}
            placeholder={intl.formatMessage({ id: 'RiverAnalysisAdd.placeh6' })}></Input>
          <div>{intl.formatMessage({ id: 'RiverAnalysisAdd.tip9' })}</div>
        </div>
      </div>
      <div className={styles.addBoxOne}>
        <div className={styles.commonTitle}>
          <span>{intl.formatMessage({ id: 'RiverAnalysisAdd.label' })}</span>
          <span className={styles.commonMust}>*</span>
        </div>
        <Space className={styles.addBoxOneRight}>
          <div onClick={polygonDraw} className={[styles.defaultBtn, polygonBtnStatus ? styles['activeBtn'] : ''].join(' ')}>
            {intl.formatMessage({ id: 'RiverAnalysisAdd.btn' })}
          </div>
          {/* <div onClick={() => polygonCenterLine("cetenPlyline")} className={[styles.defaultBtn].join(' ')}>
            {intl.formatMessage({ id: 'RiverAnalysisAdd.btn' })}
          </div> */}
          <div onClick={polygonClear} className={styles.defaultBtn}>
            {intl.formatMessage({ id: 'RiverAnalysisAdd.btn1' })}
          </div>
        </Space>
        <div>{intl.formatMessage({ id: 'RiverAnalysisAdd.tip' })}</div>
      </div>
      <div className={styles.addBoxTwo}>
        <div className={styles.commonTitle}>
          <span>{intl.formatMessage({ id: 'RiverAnalysisAdd.label1' })}</span>
          <span className={styles.commonMust}>*</span>
        </div>
        <div className={styles.addBoxTwoContent}>
          <div className={styles.addBoxTwoContentTop}>
            <div>
              <span>{intl.formatMessage({ id: 'RiverAnalysisAdd.left' })}</span>
              <span className={styles.commonMust}>*</span>
            </div>
            <Space>
              <div onClick={() => lineDraw(ENTITY_LINE_ONE)} className={[styles.defaultBtn, lineBtnStatus ? styles['activeBtn'] : ''].join(' ')}>
                선그리기
              </div>
              <div onClick={() => lineDrawDel(ENTITY_LINE_ONE)} className={styles.defaultBtn}>
                삭제
              </div>
            </Space>
          </div>
          <div className={styles.addBoxTwoContentBottom}>
            <div>
              <span>{intl.formatMessage({ id: 'RiverAnalysisAdd.left1' })}</span>
              <span className={styles.commonMust}>*</span>
            </div>
            <div>
              <Space>
                <div onClick={() => lineDraw(ENTITY_LINE_TWO)} className={[styles.defaultBtn, lineBtnStatus2 ? styles['activeBtn'] : ''].join(' ')}>
                  {intl.formatMessage({ id: 'RiverAnalysisAdd.btn4' })}
                </div>
                <div onClick={() => lineDrawDel(ENTITY_LINE_TWO)} className={styles.defaultBtn}>
                  {intl.formatMessage({ id: 'RiverAnalysisAdd.btn5' })}
                </div>
              </Space>
            </div>
          </div>
          <div>{intl.formatMessage({ id: 'RiverAnalysisAdd.tip1' })}</div>
        </div>
      </div>
      <div className={styles.addBoxThreeNew}>
        <div className={styles.commonTitle}>
          <span>{intl.formatMessage({ id: 'RiverAnalysisAdd.label3New' })}</span>
          <span className={styles.commonMust}>*</span>
          <Tooltip placement="top" title={(
            <>
              유량 수문곡선 (flow hydrograph): <br />
              유량 - 시간 관계를 나타낸 곡선
            </>
          )} color='black'>
            <Button
              type="primary"
              icon={<InfoOutlined />}
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '20px',
                marginLeft: '5px',
              }}
            />
          </Tooltip>
        </div>
        <div className={styles.addBoxThreeNewContent}>
          {/* <div>
            <span>4-1. 유량 수문곡선 입력</span>
            <span className={styles.commonMust}>*</span>

          </div>
          <div>
            <Table
              id="riverAnalysisTable"
              columns={columns}
              dataSource={tableData}
              pagination={false}
              scroll={{ y: 200 }}
              key={tableKey}
     
            ></Table>
          </div> 
          <div
            className={styles.addBoxThreeNewAdd}
            onClick={() => {
              const len = tableData.length
              if (len >= 72) {
                message.warning('최대로 72개 추가 가능')
                return
              }
              let hour = tableData[len - 1].hour
              let newHour = moment(hour, format).add(1, 'hours').format(format)
              let obj: any = {
                key: String(len + 1),
                hour: newHour,
                number: null,
              }
              setTableData([...tableData, obj])
              scrollToBottom()
            }}
          >
            <PlusOutlined />
            <span>테이블 열 추가</span>
          </div>*/}
          <div className={styles.addBoxThreeNewOne}>
            <span>
              <span>4-1. 유량 정보 조회</span>
              <span className={styles.commonMust}>*</span>
            </span>
            <Input className={styles.searchInput}
              suffix={
                <SearchOutlined
                  // onClick={() => {
                  //   setVisible(true);
                  // }}
                  onClick={onSearch}
                  style={{
                    fontSize: 16,
                    color: '#ffc000',
                  }}
                />
              }
              placeholder='관측소 조회'
              onChange={inputChange}
              value={inputValue}
              onPressEnter={onSearch}
            ></Input>

          </div>
          <div className={styles.addBoxThreeNewOne2}>
            <Input className={styles.input}
              value={csvValue}
            ></Input>
            <SaveOutlined
              onClick={handleSave}
              style={{
                fontSize: 17,
                border: '1px solid #ffc000',
                padding: '5px',
              }} />
            <DeleteOutlined
              onClick={handleDelete}
              style={{
                fontSize: 17,
                border: '1px solid #ffc000',
                padding: '5px',
              }} />
          </div>
          <span style={{
            fontSize: 11,
            marginLeft: '210px'
          }} >※ 오픈 API 제공하는 하천 유량 정보만 조회 가능</span>

          <div className={styles.addBoxThreeNewTwo}>
            <span>
              <span>4-2. 유량 수문곡선 업로드</span>
              <span className={styles.commonMust}>*</span>
            </span>
            <Upload style={{ marginLeft: '16px' }} {...uploadPropsCsv}>
              <Button icon={<UploadOutlined />}
                disabled={fileListCsv.length > 0}
              >.csv 파일 불러오기</Button>
            </Upload>
          </div>
          <div className={styles.addBoxThreeNewThree}>
            <span>4-2. 유량 수문곡선 예시 보기</span>
            <MyButton
              onClick={() => {
                const link = document.createElement('a')
                link.href = AppConfig.csvTemplate
                link.click()
              }}
            >
              파일 다운로드
            </MyButton>
          </div>
        </div>
      </div>
      <div className={styles.addBoxFour}>
        <div className={styles.commonTitle}>
          <span>{intl.formatMessage({ id: 'RiverAnalysisAdd.label3' })}</span>
          {/* <span className={styles.commonMust}>*</span> */}
        </div>
        <div className={styles.addBoxFourContent}>
          <div className={styles.addBoxFourContentTop}>
            <div style={{ width: '160px' }}>{intl.formatMessage({ id: 'RiverAnalysisAdd.left4' })}</div>
            <div className={styles.addBoxFourContentUpload}>
              <Space className={styles.addBoxFourContentSpace}>
                <div onClick={() => lineDraw(ENTITY_LINE_THREE)} className={[styles.defaultBtn, lineBtnStatus3 ? styles['activeBtn'] : ''].join(' ')}>
                  {intl.formatMessage({ id: 'RiverAnalysisAdd.btn6' })}
                </div>
                <div onClick={() => lineDrawDel(ENTITY_LINE_THREE)} className={styles.defaultBtn}>
                  {intl.formatMessage({ id: 'RiverAnalysisAdd.btn7' })}
                </div>
              </Space>
              {/*  <Upload {...uploadPropsShp}>
                <Button icon={<UploadOutlined />}>{intl.formatMessage({ id: 'RiverAnalysisAdd.placeh2' })}</Button>
              </Upload>*/}
              {/* <div style={{ margin: '8px 0', cursor: 'pointer' }} onClick={showTable} className={styles.addBoxFourContentAdd}>
                <PlusOutlined />
                <span style={{ marginLeft: '8px' }}>제방 추가</span>
              </div> */}

              {/* <UpLoadShp
                    url={"http://106.245.249.226:8087/other/fileInfo/readSHP"}
                    userId={"devUser"}
                    buttonText={"Upload SHP"}
                    SHPInfo={(info: any)=>{
                      SHPInfo(info)
                    }}
                /> */}
            </div>
          </div>
          {tableDataHeight.length > 0 && <Table rowKey={(record: any) => record.key} columns={columns2} dataSource={tableDataHeight} pagination={false}></Table>}
          {/* <div className={styles.addBoxFourContentBottom}>
            <div>{intl.formatMessage({ id: 'RiverAnalysisAdd.left5' })}</div>
            <div>
              <InputNumber min={0.1} max={20} onChange={onNumValueChange3} value={numValue3} placeholder={intl.formatMessage({ id: 'RiverAnalysisAdd.placeh3' })} style={{ width: 200 }} />
              <div style={{ fontSize: '12px', textAlign: 'right' }}>{intl.formatMessage({ id: 'RiverAnalysisAdd.tip4' })}</div>
            </div>
          </div> */}
        </div>
      </div>
      <div className={styles.addBoxFive}>
        <Collapse
          ghost
          bordered={false}
          onChange={(e: any) => {
            setCollapseKey(e)
          }}
        // defaultActiveKey={['1']}
        >
          <Panel showArrow={false} header={renderCollapse()} key={PANE_KEY}>
            <div className={styles.addBoxFiveContent}>
              <div className={styles.addBoxFiveContentTwo}>
                <div>{intl.formatMessage({ id: 'RiverAnalysisAdd.left6' })}</div>
                <Upload {...uploadPropsShp}>
                  <Button icon={<UploadOutlined />}>{intl.formatMessage({ id: 'RiverAnalysisAdd.placeh2' })}</Button>
                </Upload>
                {/* <div style={{ textAlign: 'right' }}>
                  <Input style={{ width: 150 }} placeholder='.shp 파일 불러오기' readOnly />
                </div> */}
                {/* <UpLoadShp
                  url={"http://106.245.249.226:8087/server/other/fileInfo/readSHP"}
                  userId={"devUser"}
                  SHPInfo={(info: any) => {
                    SHPInfo(info)
                  }}
                /> */}
              </div>
              <div className={styles.addBoxFiveContentOne}>
                <div>{intl.formatMessage({ id: 'RiverAnalysisAdd.left7' })}
                  <Tooltip placement="top" title={(
                    <>
                      흐름이 있는 경계면의 거친 정도를 <br />
                      나타내는 계수
                    </>
                  )} color='black'>
                    <Button
                      type="primary"
                      icon={<InfoOutlined />}
                      style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '20px',
                        marginLeft: '5px',
                      }}
                    />
                  </Tooltip>
                </div>
                {selectValue !== 'manual' ? (
                  <Select
                    value={selectValue}
                    style={{ width: 200, marginLeft: 60 }}
                    placeholder={intl.formatMessage({ id: 'RiverAnalysisAdd.placeh4' })}
                    notFoundContent={'Empty'}
                    onChange={selectChange}
                  >
                    {selectData2.map((item) => (
                      <Option key={item.value}>{item.label}</Option>
                    ))}
                  </Select>
                ) : (
                  <div>
                    <div style={{ textAlign: 'right' }}>
                      <InputNumber
                        addonAfter={<LeftOutlined onClick={() => setSelectValue(true)} style={{ cursor: 'pointer' }} />}
                        min={0.001}
                        max={2.0}
                        onChange={onNumValueChange}
                        value={numValue}
                        style={{ width: 200 }}
                      />
                    </div>
                    <div style={{ fontSize: '12px', textAlign: 'right' }}>{intl.formatMessage({ id: 'RiverAnalysisAdd.tip5' })}</div>
                  </div>
                )}
              </div>
              {/* <div className={styles.addBoxFiveContentTwo}>
                <div>{intl.formatMessage({ id: 'RiverAnalysisAdd.left6' })}</div>
                <Upload {...uploadPropsCsv}>
                  <Button icon={<UploadOutlined />}>{intl.formatMessage({ id: 'RiverAnalysisAdd.tip6' })}</Button>
                </Upload>
                <UpLoadShp
                  url={"http://106.245.249.226:8087/server/other/fileInfo/readSHP"}
                  userId={"devUser"}
                  buttonText={"Upload SHP"}
                  SHPInfo={(info: any) => {
                    SHPInfo(info)
                  }}
                />
              </div> */}
              <div className={styles.addBoxFiveContentThree}>
                <div>{intl.formatMessage({ id: 'RiverAnalysisAdd.left8' })}
                  <Tooltip placement="top" title={(
                    <>
                      (friction slope) 마찰 손실로 인해 흐르는 물의
                      에너지가 감소하는 비율을 나타내는 계수
                    </>
                  )} color='black'>
                    <Button
                      type="primary"
                      icon={<InfoOutlined />}
                      style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '20px',
                        marginLeft: '5px',
                      }}
                    />
                  </Tooltip>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ textAlign: 'right' }}>
                    <InputNumber min={0.001} max={2.0} onChange={onNumValueChange2} value={numValue2} style={{ width: 200 }} />
                  </div>
                  <div style={{ fontSize: '12px', textAlign: 'right' }}>{intl.formatMessage({ id: 'RiverAnalysisAdd.tip7' })}</div>
                </div>
              </div>
              <div className={styles.addBoxFiveContentFour}>
                <div>{intl.formatMessage({ id: 'RiverAnalysisAdd.left9' })}</div>
                <Select
                  value={selectValue2}
                  style={{ width: 200, marginLeft: 60 }}
                  placeholder={intl.formatMessage({ id: 'RiverAnalysisAdd.tip8' })}
                  notFoundContent={'Empty'}
                  onChange={selectChange2}
                >
                  {selectData3.map((item) => (
                    <Option key={item.value}>{item.label}</Option>
                  ))}
                </Select>
              </div>
            </div>
          </Panel>
        </Collapse>
      </div>
      <Space size={'large'} className={styles.addBoxBottom}>
        <MyButton onClick={handleClearAll}>{intl.formatMessage({ id: 'RiverAnalysisAdd.btn8' })}</MyButton>
        <MyButton onClick={handleAnalysis} type="primary">
          {intl.formatMessage({ id: 'RiverAnalysisAdd.btn9' })}
        </MyButton>
      </Space>

      <ModelPanel
        visible={visible}
        handleClose={() => {
          setVisible(false)
        }}
        styles={{
          width: '330px',
          position: 'fixed',
          right: '700px',
          top: '200px',
          zIndex: 1200,
        }}
      >
        <div className={styles.obsModal}>
          <div className={styles.popupTitle}>
            관측소 선택
          </div>
          {obsList.length > 0 ? (
            <div>
              <Table
                rowKey={(record) => record.obscd}
                columns={columns3}
                onRow={(record, index) => ({
                  onClick: () => {
                    handleObsClick(record)
                  },
                })}
                dataSource={obsList}
                pagination={{
                  position: ["bottomCenter"],
                  defaultCurrent: 1,
                  size: 'small',
                  defaultPageSize: 5,
                  showSizeChanger: false,
                }}
              />
            </div>
          ) : (
            <Empty />
          )}
        </div>
      </ModelPanel>
      <ModelPanel
        visible={ObsChartVisible}
        handleClose={() => {
          setObsChartVisible(false);
        }}
        styles={{
          width: '800px',
          height: '630px',
          position: 'fixed',
          left: '50%',
          top: '15%',
          marginLeft: '-350px',
          zIndex: 1004,
        }}
      >
        <ObsChartPanel waterObscdInfo={waterObscdInfo} rainObscdInfo={rainObscdInfo} onAnalysisClick={handleAnalysisClick} setCsvFileData={setCsvFileData} />
      </ModelPanel>

      <LoadingModel
                loading={loading}
                message={
                  <>
                  하천 범람 시뮬레이션이 진행 중 입니다. <br />
                  완료까지 다소 시간이 소요될 수 있습니다.
                </>
              }
                />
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
