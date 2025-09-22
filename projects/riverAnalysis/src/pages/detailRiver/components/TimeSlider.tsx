import React, { useState, useEffect, useRef, memo } from 'react'
import ReactDOM from 'react-dom'
import { Button, Slider, Space } from 'antd'
import { PauseOutlined, CaretRightOutlined, StepBackwardOutlined, StepForwardOutlined, FastForwardOutlined } from '@ant-design/icons'
import Draw, { convertCoordinates, defineProj, } from '@packages/utils'
import * as Cesium from '@cesiumgs/cesium-analytics'
// import { GeoTiffUtil } from '@packages/utils';
// import GeoTiffUtil from './geotiffutil';
const timeData = [
  '00:00',
  '00:15',
  '00:30',
  '00:45',
  '01:00',
  '01:15',
  '01:30',
  '01:45',
  '02:00',
  '02:15',
  '02:30',
  '02:45',
  '03:00',
  '03:15',
  '03:30',
  '03:45',
  '04:00',
  '04:15',
  '04:30',
  '04:45',
  '05:00',
  '05:15',
  '05:30',
  '05:45',
  '06:00',
  '06:15',
  '06:30',
  '06:45',
  '07:00',
  '07:15',
  '07:30',
  '07:45',
  '08:00',
  '08:15',
  '08:30',
  '08:45',
  '09:00',
  '09:15',
  '09:30',
  '09:45',
  '10:00',
  '10:15',
  '10:30',
  '10:45',
  '11:00',
  '11:15',
  '11:30',
  '11:45',
  '12:00',
  '12:15',
  '12:30',
  '12:45',
  '13:00',
  '13:15',
  '13:30',
  '13:45',
  '14:00',
  '14:15',
  '14:30',
  '14:45',
  '15:00',
  '15:15',
  '15:30',
  '15:45',
  '16:00',
  '16:15',
  '16:30',
  '16:45',
  '17:00',
  '17:15',
  '17:30',
  '17:45',
  '18:00',
  '18:15',
  '18:30',
  '18:45',
  '19:00',
  '19:15',
  '19:30',
  '19:45',
  '20:00',
  '20:15',
  '20:30',
  '20:45',
  '21:00',
  '21:15',
  '21:30',
  '21:45',
  '22:00',
  '22:15',
  '22:30',
  '22:45',
  '23:00',
  '23:15',
  '23:30',
  '23:45',
]

const speedOptions = [1, 1.5, 2, 3, 4, 5, 6, 7, 8, 9, 10]
let tiffUtil: any = null;
let dataSourceArr: any[] = []
let tileArr: any[] = []
let numSpeed = 5
let recordCount = 0;
let isplaying = false;
import { AppConfig } from "@/static/config"
const TimeSlider = memo((props: any) => {
  const [progress, setProgress] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [speedIndex, setSpeedIndex] = useState(0)
  const [maxLength, setmaxLength] = useState(100)
  const newprogress = useRef(0)
  const currentIndex = useRef(0)

  const { detailObj: { files }, Geotiffutil } = props

  const DepthMinMaxArr = [
    { min: 0, max: 0.5, color: "#00FEFF" },
    { min: 0.5, max: 1, color: "#00F4FC" },
    { min: 1, max: 1.5, color: "#00EBF8" },
    { min: 1.5, max: 2, color: "#00D6EF" },
    { min: 2, max: 2.5, color: "#00BFE6" },
    { min: 2.5, max: 3, color: "#00A4D9" },
    { min: 3, max: 3.5, color: "#0479C6" },
    { min: 3.5, max: 4, color: "#0B64BD" },
    { min: 4, max: 4.5, color: "#1129A4" },
    { min: 4.5, max: 5, color: "#100D98" },]
  useEffect(() => {
    if (!tiffUtil) {
      // tiffUtil = new GeoTiffUtil();
    }
  }, [])
  useEffect(() => {
    console.log('useEffect 들어오고')
    if (playing) {
      if (files.length > 0) {
        // setSpeed(Number((100 / files.length).toFixed(2)))
        // numSpeed = Number((100 / files.length).toFixed(2))
        // setmaxLength(files.length)
        // handleAddGlb(files)
        const glbFiles = files.filter((file: { ext: string }) => file.ext === ".glb")
        const TilesFiles = files.filter((file: { ext: string }) => file.ext === ".3dtiles")
        console.log(glbFiles,'glbFiles')
        console.log(TilesFiles,'TilesFiles')
        if (glbFiles.length > 0) {
          setSpeed(Number((100 / files.length).toFixed(2)))
          numSpeed = Number((100 / files.length).toFixed(2))
          setmaxLength(files.length)
          handleAddGlb(glbFiles);
        }

        if (TilesFiles.length > 0) {
          setSpeed(Number((100 / files.length).toFixed(2)))
          numSpeed = Number((100 / files.length).toFixed(2))
          setmaxLength(files.length)
          handleAdd3DTiles(TilesFiles)
        }
      }
    }
    return () => {
      console.log('?>?>?>?')
    }

  }, [playing])
  useEffect(() => {

    return () => {
      isplaying = false;
      for (let j = 0; j < dataSourceArr.length; j++) {
        let dataSourceCurr = dataSourceArr[j]
        //window.cviewer.dataSources.remove(dataSourceCurr)
        window.cviewer.scene.primitives.remove(dataSourceCurr);
      }

      if (tileArr) {
        isplaying = false;
        for (let j = 0; j < tileArr.length; j++) {
          let tileCurr = tileArr[j]
          window.cviewer.scene.primitives.remove(tileCurr);
        }
      }
    }
  }, [])

  const handleAddGlb = async (item: any) => {
    for (let i = recordCount; i < item.length; i++) {
      if (!isplaying) {
        recordCount = i
        break;
      }
      // window.cviewer.dataSources.removeAll()
      let arr = item[i].path.split("share-files")
      console.log(arr,'arr')
      if (dataSourceArr.length > 1) {
        for (let j = 0; j < dataSourceArr.length; j++) {
          let dataSourceCurr = dataSourceArr[j - 1]
          //window.cviewer.dataSources.remove(dataSourceCurr)
          if (dataSourceCurr) {
            window.cviewer.scene.primitives.remove(dataSourceCurr);
          }
        }
      }
      if (item[i].ext == ".glb" && arr.length > 0) {
        let newUrl = AppConfig.lxdt_shareUrl + arr[1] + "/" + item[i].name + item[i].ext
        console.log(newUrl,'newUrl')
        let terrainProvider = await Cesium.CesiumTerrainProvider.fromUrl(AppConfig.koreaTerrain);

        let newarr = item[i].opt.split(",")
        let newpositions = [
          Cesium.Cartographic.fromDegrees(Number(newarr[0]), Number(newarr[1])),
        ];

        let updatedPositions = await Cesium.sampleTerrain(terrainProvider, 11, newpositions)
        if (updatedPositions) {

          let newPosition = Cesium.Cartesian3.fromDegrees(
            Cesium.Math.toDegrees(updatedPositions[0].longitude),
            Cesium.Math.toDegrees(updatedPositions[0].latitude),
            updatedPositions[0].height - 1,
          );
          let newPosition1 = Cesium.Cartesian3.fromDegrees(
            Cesium.Math.toDegrees(updatedPositions[0].longitude),
            Cesium.Math.toDegrees(updatedPositions[0].latitude),
            updatedPositions[0].height + 10000,
          )
          let hpRoll = new Cesium.HeadingPitchRoll(
            Cesium.Math.toRadians(180),
            0,
            0,
          );
          let fixedFrame = Cesium.Transforms.localFrameToFixedFrameGenerator(
            'north',
            'west',
          );
          const ibl = new Cesium.ImageBasedLighting();
          let newmodel = window.cviewer.scene.primitives.add(
            await Cesium.Model.fromGltfAsync({
              url: newUrl,//"./data/models/Cesium_Air.glb", //newUrl,
              modelMatrix: Cesium.Transforms.headingPitchRollToFixedFrame(
                newPosition,//Cesium.Cartographic.toCartesian(p),
                hpRoll,
                Cesium.Ellipsoid.WGS84,
                fixedFrame,
              ),
              imageBasedLighting: ibl,
              // minimumPixelSize: 80,
              scale: 1,
            }),
          );
          console.log(newmodel,'newmodel')
          dataSourceArr.push(newmodel);
          if (i == 0) {
            window.cviewer.camera.flyTo({ destination: newPosition1 })
          }
          let numberss = await sleep(2000)
          //  let nextProgress = progress + numSpeed
          //  console.log("nextProgress", nextProgress)
          // newprogress.current = nextProgress
          setProgress((progress) => progress + numSpeed)
          if (item.length - 1 == i) {
            recordCount = 0
            setPlaying((prevPlaying) => {
              // console.log('prevPlaying', prevPlaying)
              return !prevPlaying
            })
            isplaying = !isplaying
            setProgress((progress) => 0)
          }
        }
      }
    }
  }


  // const handleAdd3DTiles = async (item: any) => {
  //   let currentIndex = 0;
  //   const totalTilesets = item.length;
  
  //   const loadNextTileset = async () => {
  //     if (!isplaying) {
  //       setPlaying(false);
  //       return;
  //     }
  
  //     if (currentIndex < totalTilesets) {
  //       const newItem = item[currentIndex];
  //       const arr = newItem.path.split("share-files");
  
  //       if (newItem.ext === ".3dtiles" && arr.length > 1) {
  //         const newUrl = AppConfig.lxdt_3dtilesUrl + arr[1] + "/" + "tileset.json";
  //         // const tileset = new Cesium.Cesium3DTileset({
  //         //   url: new Cesium.Resource({ url: newUrl })
  //         // });
  //         const tileset = await Cesium.Cesium3DTileset.fromUrl(new Cesium.Resource({url:newUrl}));  
          
  //         tileset.maximumScreenSpaceError = 1;

  //         tileset.tileVisible.addEventListener(tile => {
  //           const content = tile.content;
  //           if (content && content.featuresLength > 0) {
  //             for (let i = 0; i < content.featuresLength; i++) {
  //               const feature = content.getFeature(i);
  //               const depth = feature.getProperty('Name');
  //               if (depth) {
  //                 setFeatureColor(feature, depth);
  //               } else if (depth === 'NoData') {
  //                 setNoDataColor(feature);
  //               }
  //             }
  //           }
  //         });

  //         // 첫번째 로드되는 tileset 위치로 이동
  //         if (currentIndex === 0) {
  //           window.cviewer.flyTo(tileset);
  //         }

  //         // 새로운 tileset을 추가
  //         window.cviewer.scene.primitives.add(tileset);
  //         tileArr.push(tileset); // 새로운 tileset을 tileArr에 추가

  //         // 이전 tileset 삭제
  //         if (tileArr.length > 3) {
  //           const previousTileset = tileArr.shift(); // 이전 타일을 배열에서 제거하고 반환
  //           window.cviewer.scene.primitives.remove(previousTileset); // 이전 타일을 삭제
  //         }
  //         currentIndex++;
  //         setProgress((currentIndex / totalTilesets) * 100);

  //         if (currentIndex === totalTilesets) {
  //           setPlaying(false);
  //         } else {
  //           setTimeout(loadNextTileset, 2000);
  //         }
          
  //       } else {
  //         currentIndex++;
  //         setProgress((currentIndex / totalTilesets) * 100);
  //         setTimeout(loadNextTileset, 2000);
  //       }
  //     }
  //   };
  //   loadNextTileset();
  // };
  
  const handleAdd3DTiles = async (item: any) => {
    const totalTilesets = item.length;
    console.log(totalTilesets,'totalTilesets')
    const loadNextTileset = async () => {
      if (!isplaying) {
        setPlaying(false);
        return;
      }
  
      if (currentIndex.current < totalTilesets) {
        const newItem = item[currentIndex.current];
        const arr = newItem.path.split("share-files");
        console.log(newItem,'newItem')
        if (newItem.ext === ".3dtiles" && arr.length > 1) {
          const newUrl = AppConfig.lxdt_3dtilesUrl + arr[1] + "/" + "tileset.json";
          // const tileset = new Cesium.Cesium3DTileset({
          //   url: new Cesium.Resource({ url: newUrl })
          // });
          console.log(newUrl,'newUrl')
          const tileset = await Cesium.Cesium3DTileset.fromUrl(new Cesium.Resource({url: newUrl}));
          console.log(tileset,'tileset')
          // tileset.readyPromise.then(() => {
            tileset.maximumScreenSpaceError = 1;
          
            tileset.tileVisible.addEventListener(tile => {
              const content = tile.content;
              console.log(content,'content')
              if (content && content.featuresLength > 0) {
                for (let i = 0; i < content.featuresLength; i++) {
                  const feature = content.getFeature(i);
                  console.log(feature,'feature')
                  const depth = feature.getProperty('Name');
                  console.log(depth,'depth')
                  if (depth) {
                    setFeatureColor(feature, depth);
                  } else if (depth === 'NoData') {
                    setNoDataColor(feature);
                  }
                }
              }
            });
          // let tileset : Cesium.Cesium3DTileset ;
          // Cesium.Cesium3DTileset.fromUrl(new Cesium.Resource({url: newUrl})).then(res =>{
          //   tileset = res
          //   console.log(tileset,'tileset')
          //   // tileset.readyPromise.then(() => {
          //     tileset.maximumScreenSpaceError = 1;
          //     console.log('????::')
          //     tileset.tileVisible.addEventListener(tile => {
          //       const content = tile.content;
          //       console.log(content,'content')
          //       if (content && content.featuresLength > 0) {
          //         for (let i = 0; i < content.featuresLength; i++) {
          //           const feature = content.getFeature(i);
          //           console.log(feature,'feature')
          //           const depth = feature.getProperty('Name');
          //           console.log(depth,'depth')
          //           if (depth) {
          //             setFeatureColor(feature, depth);
          //           } else if (depth === 'NoData') {
          //             setNoDataColor(feature);
          //           }
          //         }
          //       }
          //     });
            // })
  
            if (currentIndex.current === 0) {
              window.cviewer.flyTo(tileset);
            }
  
            window.cviewer.scene.primitives.add(tileset);
            tileArr.push(tileset);
  
            if (tileArr.length > 3) {
              const previousTileset = tileArr.shift();
              window.cviewer.scene.primitives.remove(previousTileset);
            }
            currentIndex.current++;
            setProgress((currentIndex.current / totalTilesets) * 100);
  
            if (currentIndex.current === totalTilesets) {
              setPlaying(false);
            } else {
              setTimeout(loadNextTileset, 2000);
            }
          // });
        } else {
          currentIndex.current++;
          setProgress((currentIndex.current / totalTilesets) * 100);
          setTimeout(loadNextTileset, 2000);
        }
      }
    };
    loadNextTileset();
  };

  // Depth 값에 따라 색상을 설정하는 함수
  function setFeatureColor(feature: { color: Cesium.Color }, depth: number) {
    if (depth < 1) {
      feature.color = Cesium.Color.fromCssColorString("#00FEFF");
    } else if (depth < 1.5) {
      feature.color = Cesium.Color.fromCssColorString("#00EBF8");
    } else if (depth < 2) {
      feature.color = Cesium.Color.fromCssColorString("#00D6EF");
    } else if (depth < 2.5) {
      feature.color = Cesium.Color.fromCssColorString("#00BFE6");
    } else if (depth < 3) {
      feature.color = Cesium.Color.fromCssColorString("#0479C6");
    } else {
      feature.color = Cesium.Color.fromCssColorString("#1129A4");
    }
  }

  // NoData에 대한 색상을 설정하는 함수
  function setNoDataColor(feature: { color: Cesium.Color }) {
    feature.color = Cesium.Color.fromCssColorString("#00FEFF");
  }

  // 마지막 타일 가시화
  const LoadLastTile = async (item: any) => {
    const lastItem = item[item.length - 1]; // 마지막 타일
    const arr = lastItem.path.split("share-files");
    const newUrl = AppConfig.lxdt_3dtilesUrl + arr.slice(1).join("") + "/tileset.json";    
    // const tileset = new Cesium.Cesium3DTileset({
    //   url: new Cesium.Resource({ url: newUrl })
    // });
    const tileset = await Cesium.Cesium3DTileset.fromUrl(new Cesium.Resource({url:newUrl}));
    // tileset.readyPromise.then(() => {
    //   tileset.maximumScreenSpaceError = 1;
  
    //   tileset.tileVisible.addEventListener(tile => {
    //     const content = tile.content;
    //     if (content && content.featuresLength > 0) {
    //       for (let i = 0; i < content.featuresLength; i++) {
    //         const feature = content.getFeature(i);
    //         const depth = feature.getProperty('Name');
    //         if (depth) {
    //           setFeatureColor(feature, depth);
    //         } else if (depth === 'NoData') {
    //           setNoDataColor(feature);
    //         }
    //       }
    //     }
    //   });
  
    //   window.cviewer.flyTo(tileset);
    //   window.cviewer.scene.primitives.add(tileset);
    //   tileArr.push(tileset);

    // });
    tileset.tileVisible.addEventListener(tile => {
      const content = tile.content;
      if (content && content.featuresLength > 0) {
        for (let i = 0; i < content.featuresLength; i++) {
          const feature = content.getFeature(i);
          const depth = feature.getProperty('Name');
          if (depth) {
            setFeatureColor(feature, depth);
          } else if (depth === 'NoData') {
            setNoDataColor(feature);
          }
        }
      }
    });
  
    window.cviewer.flyTo(tileset);
    window.cviewer.scene.primitives.add(tileset);
    tileArr.push(tileset);
  };

  const sleep = (time: number) => {
    return new Promise(resolve => setTimeout(resolve, time)); // time

  }

  const handleSliderChange = async (value: any) => {
    const totalTilesets = files.filter((file: { ext: string }) => file.ext === ".3dtiles").length;
    const newIndex = Math.round((value / 100) * totalTilesets);
    currentIndex.current = newIndex;
    setProgress(value);

    // 현재 로드된 타일셋을 모두 제거
    while (tileArr.length > 0) {
      const tile = tileArr.pop();
      window.cviewer.scene.primitives.remove(tile);
    }

    // 새로운 인덱스에 맞는 타일셋을 로드
    if (newIndex < totalTilesets) {
      const newItem = files.filter((file: { ext: string }) => file.ext === ".3dtiles")[newIndex];
      if (newItem) {
        const arr = newItem.path.split("share-files");
        if (newItem.ext === ".3dtiles" && arr.length > 1) {
          const newUrl = AppConfig.lxdt_3dtilesUrl + arr[1] + "/" + "tileset.json";
          // const tileset = new Cesium.Cesium3DTileset({
          //   url: new Cesium.Resource({ url: newUrl })
          // });
          const tileset = await Cesium.Cesium3DTileset.fromUrl(new Cesium.Resource({ url: newUrl}));

          // tileset.readyPromise.then(() => {
          //   tileset.maximumScreenSpaceError = 1;
          //   window.cviewer.scene.primitives.add(tileset);
          //   tileArr.push(tileset);
          //   window.cviewer.flyTo(tileset);
          // });
          tileset.tileVisible.addEventListener(tile => {
            tileset.maximumScreenSpaceError = 1;
            window.cviewer.scene.primitives.add(tileset);
            tileArr.push(tileset);
            window.cviewer.flyTo(tileset);
          });
        }
      }
    }
  }

  const handlePlayPause = () => {
    setPlaying((prevPlaying) => {
      return !prevPlaying
    })
    isplaying = !isplaying
  }

  const handleStepBackward = () => {
    setPlaying(false)
    setProgress((prevProgress) => Math.max(0, prevProgress - 1.5))
  }

  const handleStepForward = () => {
    setPlaying(false)
    setProgress((prevProgress) => Math.min(timeData.length - 1, prevProgress + 1.5))
  }

  return (
    <div>
      {ReactDOM.createPortal(
        <div
          style={{
            background: '#595959', // #595959
            position: 'absolute',
            left: '540px',
            top: '40px',
            zIndex: 1200
            // width: 500,
            // height: '40px',
          }}
        >
          <Space direction="horizontal" style={{ padding: 20 }}>
            <Button onClick={handleStepBackward} disabled>
              <StepBackwardOutlined style={{ fontSize: 22 }} />
            </Button>

            <Slider tooltip={{ open: false }}
              value={progress} max={100}
              onChange={handleSliderChange} style={{ width: 300 }} />
            <Button onClick={handleStepForward} disabled>
              <StepForwardOutlined style={{ fontSize: 22 }} />
            </Button>
            <Button onClick={handlePlayPause}>
              {playing ? <PauseOutlined style={{ fontSize: 22 }} /> : <CaretRightOutlined style={{ fontSize: 22 }} />}</Button>

            {files.filter((file: { ext: string }) => file.ext === ".3dtiles").length > 0 && (
             <Button onClick={() => LoadLastTile(files)}>
                <FastForwardOutlined style={{ fontSize: 22 }} />
              </Button>
)}
            {/* <Button style={{ width: 70 }} onClick={handleSpeedChange}>
              &gt;&gt;{speed}X
            </Button> */}
            {/* <Button onClick={handleMinClick}>Min</Button>
            <Button onClick={handleMaxClick}>Max</Button> */}
          </Space>
        </div>,
        document.body
      )}
    </div>
  )
})
TimeSlider.displayName = 'TimeSlider'
export default TimeSlider
