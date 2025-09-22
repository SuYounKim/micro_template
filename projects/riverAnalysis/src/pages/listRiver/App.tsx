/* eslint-disable no-empty */
import React, { useState, useEffect } from 'react'
import styles from './index.less'
// import { Icon } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { MyModelPanel, MyButton, Input, Table, } from '@component/ui'
import { Cartesian3, Model, Matrix4, HeadingPitchRange, HeightReference, Color, ColorBlendMode } from '@cesiumgs/cesium-analytics'
import * as Cesium from '@cesiumgs/cesium-analytics'
import { useIntl } from 'react-intl'
import { message, Tooltip } from 'antd'
//react-redux ++++++++
import { connect, ConnectedProps } from 'react-redux'
// import { tableData as defaultData } from './data'
import { getListData, getListdetail, deleteData } from "@/services/index"
import { AppConfig } from "@/static/config"

// Props from parent
interface OwnProps {
  isAddCallback: (isAdd: boolean) => void;
  isDetailCallback: (isDetail: boolean, data?: any) => void;
}

// Data types
interface RiverData {
  simulId: string;
  simulNm: string;
  createDate: string;
  simulStat: string;
  [key: string]: any;
}

// Props from Redux
const mapState = (state: any) => ({
  user: state.user
});

const connector = connect(mapState);

type PropsFromRedux = ConnectedProps<typeof connector>;

// Combined props type
type Props = PropsFromRedux & OwnProps;

const ListRiver: React.FC<Props> = (props) => {
  const { dispatch, user, isAddCallback, isDetailCallback } = props;
  const intl = useIntl();
  const [visible, setVisible] = useState(true);
  const [inputValue, setInputValue] = useState('');
  const [clickRow, setClickRow] = useState<RiverData | null>(null);
  const [isAdd, setIsAdd] = useState(false);
  const [isDetail, setIsDetail] = useState(false);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [total, setTotal] = useState(0);
  const [tableSelectedArr, setTableSelectedArr] = useState<RiverData[]>([]);
  const [tableData, setTableData] = useState<RiverData[]>([]);
  const [failMessage, setFailMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const columns = [
    {
      title: intl.formatMessage({ id: 'RiverAnalysisList.column' }),
      dataIndex: 'id',
      width: 50,
      render: (text: any, record: any, index: number) => `${index + 1}`,
    },
    {
      title: intl.formatMessage({ id: 'RiverAnalysisList.column1' }),
      dataIndex: 'simulNm',
      key: 'simulNm',
    },
    {
      title: intl.formatMessage({ id: 'RiverAnalysisList.column2' }),
      dataIndex: 'createDate',
      key: 'createDate',
      width: 100,
    },
    {
      title: intl.formatMessage({ id: 'RiverAnalysisList.column3' }),
      dataIndex: 'simulStat',
      key: 'simulStat',
      width: 60,
      render: (text: any, record: any, index: any) => {
        if (text == "0") {
          return <span> 대기중</span>
        } else if (text == "1") {
          return <span>진행중</span>
        } else if (text == "2") {
          return <span>성공</span>
        } else if (text == "3") {
          return <span>실패</span>
        }
      },
    },
    {
      title: intl.formatMessage({ id: 'RiverAnalysisList.column4' }),
      dataIndex: 'simulStat',
      key: 'simulStat',
      width: 80,
      render: (text: any, record: any, index: number) => {
        if (text == '2') {
          return (
            <div onClick={() => handleResultClick(record)} style={{ border: '1px solid #f9d465', borderRadius: '6px', padding: '2px 6px', width: '80px' }}>
              {intl.formatMessage({ id: 'RiverAnalysisList.btn2' })}
            </div>
          )
        } else if (text == '3') {
          return (
            <Tooltip title={failMessage} placement="right">
            <div onClick={() => handleFailClick(record)} style={{ border: '1px solid #f9d465', borderRadius: '6px', padding: '2px 6px', width: '80px' }}>
              실패 메시지<br/>확인
            </div>
          </Tooltip>
          )
        }
        else {
          return null
        }
      },
    },
  ]


  // 사용자 정보 확인
  useEffect(() => {
      handleGetList();
  }, []);

  const handleGetList = async () => {

    setIsLoading(true);
    try {
      const parm = {
        pageNum: 0,
        pageSize: 500,
        name: inputValue,
        userId: 'devonpoom4',
      };

      console.log('API 호출 파라미터:', parm);
      const res = await getListData(parm);
      
      // res가 존재하고, 올바른 응답 구조를 가지고 있는지 확인
      if (res?.code === 200 && res?.data?.code === 200 && res.data?.data?.list) {
        const sortedList = res.data.data.list.sort((a: RiverData, b: RiverData) => {
          const dateA = new Date(a.createDate).getTime();
          const dateB = new Date(b.createDate).getTime();
          return dateB - dateA;
        });
        setTableData(sortedList);
        setTotal(res.data.data.totalCnt);
      } else {
        console.error('API 응답 구조 오류:', res);
        message.error('데이터를 불러오는데 실패했습니다.');
      }
    } catch (error) {
      console.error('데이터 조회 실패:', error);
      message.error('데이터 조회 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const onSearch = () => {
    handleGetList();
  };

  const inputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleResultClick = (row: RiverData) => {
    // 기존 코드 주석 처리
    // props.isDetailCallback(true, row);

    // GLB 파일 로딩 방식으로 변경
    loadInundationBoundaryGLBs();
  };

  const loadInundationBoundaryGLBs = async () => {
    try {
      // 기존 엔티티들 제거
      if (window.cviewer && window.cviewer.entities) {
        window.cviewer.entities.removeAll();
      }

      // 범람 경계 위치
      const inundationLocation = { longitude: 127.3515, latitude: 36.6246 };

      // 카메라를 먼저 이동
      await window.cviewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(
          inundationLocation.longitude,
          inundationLocation.latitude,
          7000
        ),
        orientation: {
          heading: Cesium.Math.toRadians(0),
          pitch: Cesium.Math.toRadians(-45),
          roll: 0
        },
        duration: 3.0
      });

      console.log('Camera moved to inundation location');
      message.success('카메라가 범람 경계 위치로 이동했습니다.');

      // GLB 파일 URL 생성 (10:30 ~ 15:00)
      const glbUrls: string[] = [];
      const baseUrl = 'http://106.245.249.226:8087/share-files/Rhino/river/glbtest2/';

      const times = [];
      for (let hour = 10; hour <= 23; hour++) {
        if (hour === 10) {
          times.push('10 30 00');
        } else {
          times.push(`${hour.toString().padStart(2, '0')} 00 00`);
          if (hour < 23) {
            times.push(`${hour.toString().padStart(2, '0')} 30 00`);
          }
        }
      }

      times.forEach(time => {
        const fileName = `Inundation Boundary (13JUL2023 ${time} Value_0).glb`;
        const encodedFileName = encodeURIComponent(fileName);
        glbUrls.push(`${baseUrl}${encodedFileName}`);
      });

      console.log(`Loading ${glbUrls.length} GLB files...`);
      message.info(`${glbUrls.length}개의 GLB 파일을 로드합니다.`);

      // GLB 파일들을 순차적으로 로드 (Entity 방식 사용)
      for (let i = 0; i < glbUrls.length; i++) {
        const url = glbUrls[i];
        
        try {
          console.log(`Loading GLB file ${i + 1}/${glbUrls.length}:`, url);

          const position = Cesium.Cartesian3.fromDegrees(
            inundationLocation.longitude,
            inundationLocation.latitude,
            0
          );

          const heading = Cesium.Math.toRadians(0);
          const pitch = Cesium.Math.toRadians(0);
          const roll = Cesium.Math.toRadians(0);

          const headingPitchRoll = new Cesium.HeadingPitchRoll(heading, pitch, roll);
          const orientation = Cesium.Transforms.headingPitchRollQuaternion(
            position,
            headingPitchRoll
          );

          // Entity 방식으로 GLB 로드 (lineWidth 오류 방지)
          const entity = window.cviewer.entities.add({
            name: `inundation_${i + 1}`,
            position: position,
            orientation: orientation,
                         model: {
               uri: url,
               minimumPixelSize: 128,
               maximumScale: 20000,
               scale: 1.0,
               heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
               imageBasedLightingFactor: new Cesium.Cartesian2(0.7, 0.7),
               // 추가 렌더링 옵션들
               silhouetteSize: 0.0,
               colorBlendMode: Cesium.ColorBlendMode.HIGHLIGHT,
               colorBlendAmount: 0.3,
               shadows: Cesium.ShadowMode.DISABLED,
               incrementallyLoadTextures: true,
               clampAnimations: true
             }
          });

          console.log(`GLB file ${i + 1} loaded as entity successfully`);

          // 첫 번째 모델이 로드되면 해당 위치로 카메라 이동
          if (i === 0) {
            await window.cviewer.flyTo(entity);
            console.log(`Camera moved to first GLB model`);
            message.success(`첫 번째 GLB 모델이 로드되었고 카메라가 이동했습니다!`);
          }

          // 각 모델 로드 사이에 지연 추가
          if (i < glbUrls.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 500));
          }

        } catch (glbError) {
          console.error(`Failed to load GLB file ${i + 1}:`, glbError);
          
          // lineWidth 오류인지 확인
          if (glbError.message && glbError.message.includes('lineWidth')) {
            console.error(`GLB file ${i + 1} has lineWidth rendering issue, skipping...`);
            message.warning(`GLB 파일 ${i + 1}이 렌더링 오류로 인해 건너뛰어졌습니다.`);
          }
          
          // 개별 파일 로딩 실패해도 계속 진행
        }
      }

      message.success(`${glbUrls.length}개의 GLB 파일 로딩이 완료되었습니다!`);
      console.log('All GLB files loaded successfully');

    } catch (error) {
      console.error('GLB 파일 로드 중 오류 발생:', error);
      message.error("GLB 파일 로드 중 오류가 발생했습니다.");
    }
  };

  const handleFailClick = (row: RiverData) => {
    getListdetail(row.simulId).then(res => {
      if (res.code === 200 && res.data.code === 200) {
        setFailMessage(res.data.data.rsltMsg);
      } else {
        message.warning("no detail data!!!");
      }
    });
  };

  const handleClick = () => {
    setIsAdd(true);
    isAddCallback(true);
  };

  const onDelete = () => {
    const hasInProgressItems = tableSelectedArr.some(item => 
      item.simulStat === "0" || item.simulStat === "1"
    );

    if (hasInProgressItems) {
      message.warning("현재 시뮬레이션이 '진행중'이거나 '대기중' 상태이므로 삭제할 수 없습니다. 분석이 완료된 후에 다시 시도해 주세요.");
      return;
    }

    const ids = tableSelectedArr.map(item => item.simulId);
    deleteData({ ids }).then(() => {
      handleGetList();
    });
  };

  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: RiverData[]) => {
      setTableSelectedArr(selectedRows);
    },
  };

  return (
    <div className={styles.listRiver}>
      <div className={styles.listRiverTitle}>{intl.formatMessage({ id: 'RiverAnalysisList.title' })}</div>
      <div className={styles.listRiverOne}>
        <div>{intl.formatMessage({ id: 'RiverAnalysisList.label' })}</div>
        <MyButton onClick={onDelete} disabled={isLoading}>
          {intl.formatMessage({ id: 'RiverAnalysisList.btn' })}
        </MyButton>
      </div>
      <div className={styles.listRiverTwo}>
        <div>{intl.formatMessage({ id: 'RiverAnalysisList.label1' })}</div>
        <Input
          suffix={
            <SearchOutlined
              onClick={onSearch}
              style={{
                fontSize: 16,
                color: '#ffc000',
              }}
            />
          }
          placeholder={intl.formatMessage({ id: 'RiverAnalysisList.label2' })}
          onChange={inputChange}
          value={inputValue}
          onPressEnter={onSearch}
          disabled={isLoading}
        />
      </div>
      <div className={styles.listRiverThree}>
        <Table
          loading={isLoading}
          pagination={{
            current: pageNo,
            total: total,
            pageSize: pageSize,
            onChange: (page, pageSize) => {
              setPageNo(page);
              setPageSize(pageSize || 5);
            },
            size: 'small',
          }}
          dataSource={tableData}
          columns={columns}
          onRow={(record) => ({
            onClick: () => {
              setClickRow(record);
            },
          })}
          rowClassName={(record) => {
            return record.simulId === clickRow?.simulId ? styles.clickRowSty : '';
          }}
          rowKey={(record) => record.simulId}
          rowSelection={{
            type: 'checkbox',
            ...rowSelection,
          }}
        />
      </div>
      <div className={styles.listRiverBottom}>
        <MyButton type="primary" onClick={handleClick} style={{ width: '200px' }}>
          {intl.formatMessage({ id: 'RiverAnalysisList.btn1' })}
        </MyButton>
      </div>
    </div>
  );
};

export default connector(ListRiver);
