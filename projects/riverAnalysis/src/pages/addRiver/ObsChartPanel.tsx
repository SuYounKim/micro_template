import React, { useEffect, useState } from 'react';
import { DatePicker, Tooltip, Button, message, Radio } from 'antd';
import { connect } from 'react-redux'
import {
  CloseOutlined,
  SearchOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons';

import DemoDualAxes from './chartBarDay';
import moment from 'moment';
import { useIntl } from 'react-intl';

const prefix = 'river-ObsChartPanel';
import styles from './ObsChartPanel.less';
import { getObsFlowwater, getObsRainfall } from '@/services';
const ObsChartPanel = (props: { waterObscdInfo: any, rainObscdInfo: any, onAnalysisClick: any, setCsvFileData:any}) => {
  const {
  } = props;
  const [dialogType, setDialogType] = useState('levelChart');
  const [data, setData] = useState([]);
  const [time1, setTime1] = useState(undefined);
  const [time2, setTime2] = useState(undefined);

  const panelSet = {
    levelChart: {
      title: '강수량 그래프',
      data: () => {
        let temp: {}[] = [];
        data.map((item) => {
          let key = 'ymdhm';
          // if (selectGb == 'H') {
          //   key = 'ymdh';
          // } else {
          //   key = 'ymd';
          // }
          let obj = {};
          obj['ymdhm'] =
            item[key]
              .match(/(\d{4})(\d{2})(\d{2})/)
              .filter((item: any, index: number) => index > 0)
              .join('-') +
            ' ' +
            item[key].slice(-2) +
            ':00';
          obj['rf'] = Number(item.fw);
          temp.push(obj);
        });
        return temp;
      },
      chart: <DemoDualAxes lineData={data} barData={data} height={250} width={750} />,
    },

  };

  //하천 범람 분석 실행
  const handleAnalysisClick = () => {
    if (data.length === 0){
      message.warning('기간 설정 후 유량 정보 등록이 가능합니다.')
    }else {
      props.onAnalysisClick();
      // Openapi 유량 데이터로 생성한 csv 파일을 props로 상위 컴포넌트에 전달
      const csvString = convertToCSV(data);
      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
      const file = new File([blob], "ChartData.csv", { type: 'text/csv' });
      props.setCsvFileData(file)
    }
  };

  const onChange1 = (value: any, dateString: any) => {
    setTime1(value);
  };

  const onChange2 = (value: any, dateString: any) => {
    setTime2(value);
  };

  const disabledDate1 = (current: any) => {
    let result = false;
    if (current) {
      let amount = 365;
      if (
        current < moment().subtract(amount, 'days') ||
        current > moment().endOf('day')
      ) {
        result = true;
      } else {
        result = false;
      }
    }
    return result;
  };
  const disabledDate2 = (current: any) => {
    if (time1) {
      let select = moment(time1).format('YYYY-MM-DD');
      let select1 = moment().format('YYYY-MM-DD');
      let x = moment(select);
      let y = moment(select1);
      let duration = moment.duration(y.diff(x));
      let days = 30;
      if (duration.get('months') == 0) {
        days = duration.get('days');
      }
      return !(
        current > moment(select).subtract(0, 'days').endOf('day') &&
        current < moment(select).subtract(-days, 'days').endOf('day')
      );
    } else {
      return true;
    }
  };

  const handlerSearch = async () => {
    if (!time1) {
      message.error('조회기간을 설정해주세요.');
      return;
    }

    // 시작 시간 설정
    let select = moment(time1).format('YYYYMMDDHH');
    let calculatedTime2; // 계산된 time2를 저장할 변수

    // 종료 시간 설정: 사용자가 종료 시간을 선택하지 않은 경우, 시작 시간에서 72시간 뒤로 설정
    if (!time2) {
      calculatedTime2 = moment(time1).add(71, 'hours');
      setTime2(calculatedTime2); // time2 상태 업데이트
    } else {
      calculatedTime2 = moment(time2);
    }

    // 시작 시간, 종료 시간이 72이 넘어가는 경우, 안내 공지 띄우기
    const duration = moment.duration(calculatedTime2.diff(moment(time1)));
    if (duration.asHours() > 71) {
      message.error('조회 기간은 72시간 내 설정 가능합니다.');
      return;
    }

    let select1 = calculatedTime2.format('YYYYMMDDHH');
    const startDate = select;
    const endDate = select1;

    //강수량 조회 param
    let parm = {
      obscd: props.rainObscdInfo.rfobscd,
      startdate: startDate,
      enddate: endDate,
      type: '.json'
    };
    //유량 조회 param
    let parm2 = {
      obscd: props.waterObscdInfo.wlobscd,
      startdate: startDate,
      enddate: endDate,
      type: '.json'
    };
    try {
      const res = await getObsRainfall(parm);
      let newData: any = [];
      if (!res.code) {
        newData = res.content.map((item: { ymdhm: any; rf: any; }) => ({
          ymdhm: item.ymdhm,
          rf: item.rf
        }));
      }

      const res2 = await getObsFlowwater(parm2);
      if (!res2.code) {
        res2.content.forEach((item: { ymdhm: any; fw: any; }) => {
          // 수위 데이터의 ymdhm이 강우량 데이터에 존재하는지 확인
          const index = newData.findIndex((newItem: { ymdhm: any; }) => newItem.ymdhm === item.ymdhm);
          if (index !== -1) {
            // ymdhm이 동일한 경우, fw 값을 추가
            newData[index] = { ...newData[index], fw: parseInt(item.fw) };
          } else {
            // 새로운 ymdhm이라면, 새 객체를 배열에 추가
            newData.push({ ymdhm: item.ymdhm, fw: parseInt(item.fw) });
          }
        });
      }

      newData.sort((a, b) => a.ymdhm.localeCompare(b.ymdhm));

      const baseTime = moment(time1);
      const convertData = newData.map((item: { ymdhm: moment.MomentInput; }) => {
        const currentTime = moment(item.ymdhm, 'YYYYMMDDHH');
        const duration = moment.duration(currentTime.diff(baseTime));
        // duration.asHours()의 결과를 toFixed(0)로 소수점을 제거한 후, 음수인지 확인
        // 음수라면 0으로 설정
        let hours = Math.max(0, parseInt(duration.asHours().toFixed(0)));
        return { ...item, ymdhm: hours };
      });

      // rf 및 fw 데이터 확인 후 알림 표시
      const allRfZero = convertData.every((item: { rf?: number }) => item.rf === 0);
      const allFwZero = convertData.every((item: { fw?: number }) => Number.isNaN(item.fw));

      if (allRfZero && allFwZero) {
        message.warning('조회된 유량 데이터와 강수량 데이터가 없습니다.');
      } else if (allRfZero) {
        message.warning('조회된 강수량 데이터가 없습니다.');
      } else if (allFwZero) {
        message.warning('조회된 유량 데이터가 없습니다.');
      }

      setData(convertData);
    } catch (error) {
      message.warning('handlerSearch error');
    }
  }


  const convertTime = (ymdhm: any) => {
    // 시간 데이터를 숫자로 변환
    let hour = parseInt(ymdhm, 10);

    // 24로 나눈 나머지를 새로운 시간으로 사용
    let adjustedHour = hour % 24;

    // 숫자를 문자열로 변환하고, 필요한 경우 앞에 '0'을 추가하여 항상 두 자리수를 유지
    let adjustedHourString = adjustedHour.toString().padStart(2, '0');

    return adjustedHourString;
  };

  // CSV 문자열 생성 함수
  const convertToCSV = (data: any[]) => {
    const csvRows: string[] = [];

    // 데이터를 순회하며 각 행의 값을 CSV 형식의 문자열로 변환
    data.forEach(item => {
      csvRows.push(`${convertTime(item.ymdhm)}:00,${item.fw}`);
    });

    // 모든 행을 개행 문자로 연결하여 최종 CSV 문자열을 생성
    return csvRows.join('\n');
  };

  // CSV 다운로드 함수
  const downloadCSV = (data: any[]) => {
    const csvString = convertToCSV(data);
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'chartData.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadCSV = () => {
    if (data.length > 0) {
      downloadCSV(data);
    } else {
      message.warning('차트 생성 후 다운로드 가능합니다.')
    }

  }

  return (
    <div className={styles.obsChart}>
      <div className={styles.header}>
        <div className={styles.title}>
          강수량 및 유량 데이터 조회
        </div>
        <div className={styles.left}>
          관측소 명 : {props.waterObscdInfo ? props.waterObscdInfo.obsnm : ''}
        </div>
        <div className={styles.left}>
          주소 : {props.waterObscdInfo ? props.waterObscdInfo.addr + ' ' + props.waterObscdInfo.etcaddr : ''}
        </div>
        <div className={styles.left2}>
        ※ 강수량 자료는 해당 수위 관측소에 가장 가까운 강수량 관측소에서 조회됩니다.
        </div>
      </div>
      <div className={styles.middle}>
        <div className={styles.box}>
          <div
            className={styles.item}
            style={{ flexDirection: 'column' }}
          >
            <div
              className={styles.content}
              style={{
                width: '95%',
                justifyContent: 'flex-start',
                marginTop: '10px',
              }}
            >
              <span style={{ width: '90px' }}>단위</span>
              시간 단위
            </div>

            <div
              className={styles.item}
              style={{ flexDirection: 'column' }}
            >
              <div
                className={styles.content}
                style={{ width: '95%', marginTop: '10px' }}
              >
                <span style={{ width: '90px' }}>
                  조회기간
                </span>

                <DatePicker
                  format="YYYY-MM-DD HH:mm:ss"
                  size={'small'}
                  value={time1}
                  disabledDate={disabledDate1}
                  disabledTime={null}
                  onChange={onChange1}
                  showTime={{
                    defaultValue: moment('00:00:00', 'HH:mm:ss'),
                  }}
                />
                <span style={{ width: '50px', textAlign: 'center' }}>부터</span>
                <DatePicker
                  format="YYYY-MM-DD HH:mm:ss"
                  size={'small'}
                  value={time2}
                  disabledDate={disabledDate2}
                  disabledTime={null}
                  onChange={onChange2}
                  showTime={{
                    defaultValue: moment('00:00:00', 'HH:mm:ss'),
                  }}
                />
                <span style={{ width: '50px', textAlign: 'center' }}>까지</span>
                <SearchOutlined
                  onClick={handlerSearch}
                  style={{
                    fontSize: 16,
                    color: '#ffc000'
                  }}
                />
              </div>
            </div>
          </div>
        </div>
        <div className={styles.chart}>
          {panelSet[dialogType + ''].chart}
        </div>
        <div className={styles.bottom}>
          <div
            className={styles.btn1} onClick={handleDownloadCSV}>
            유량 정보 다운로드
          </div>
          <div
            className={styles.btn2} onClick={handleAnalysisClick}>
            유량 정보로 하천 범람 분석
          </div>
        </div>
      </div>
    </div>
  );
};
//react-redux ++++++++
const mapStateToProps = (state: any) => {
  return {
    ...state.global.childComponentState,
  }
}

export default connect(mapStateToProps)(ObsChartPanel)
