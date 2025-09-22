import React from 'react';
import { DualAxes } from '@ant-design/plots';
import { connect } from 'react-redux';

export type DemoDualChartsLine = {
  lineData: Array<any>;
  barData: Array<any>;
  height: number;
  width: number;
};

const DemoDualAxes: React.FC<DemoDualChartsLine> = (props) => {
  const { lineData, barData, height, width } = props;
  // 유량 데이터 최소값과 최대값 계산
  const fwValues = barData.map(item => item.fw);
  const maxFwValue = Math.max(...fwValues);

  const config = {
    data: [lineData, barData],
    height,
    width,
    legend: {
      custom: true, 
      items: [
        {
          name: '유량', // 범례에 표시될 이름
          value: 'fw', // 실제 데이터에서 참조하는 필드 이름
          marker: { symbol: 'line', style: { stroke: '#ffaa00' } }, // 라인 차트에 맞는 마커 설정
        },
        {
          name: '강수량', // 범례에 표시될 이름
          value: 'rf', // 실제 데이터에서 참조하는 필드 이름
          marker: { symbol: 'square', style: { fill: '#4467db' } }, // 컬럼 차트에 맞는 마커 설정
        }
      ]
    },
    xField: 'ymdhm',
    yField: ['fw', 'rf'],
    geometryOptions: [
      {
        geometry: 'line',
        color: '#ffaa00', 
      },
      {
        geometry: 'column',
        color: '#4467db',
      },
    ],
    tooltip: {
      // 공통 tooltip 설정, 각 geometry에 맞게 조정 가능
      shared: true,
      showMarkers: true,
      customContent: (title, items) => {
        // 필요에 따라 커스텀 툴팁 컨텐츠 구현
      },
    },
    // xAxis 설정은 DualAxes 전체에 적용
    xAxis: {
      title: {
        text: '경과 시간(시간)', 
        style: {
          fontSize: 13,
          fontWeight: 'bold', 
        },
      },
      tooltip: {
        formatter: (barData: { rf: any; }) => {
          return { name: '강수량', value: barData.rf };
        },
      },
    },
    yAxis: {
      fw: {
        title: {
          text: '유량',
          style: {
            fontSize: 13,
            fontWeight: 'bold', 
          
          },
        },
        position: 'right', 
        min: 0, 
        max: maxFwValue, 
        label: {
          formatter: (text) => `${text}m³/s`,
        },
      },
  
      rf: {
        title: {
          text: '강수량', 
          style: {
            fontSize: 13, 
            fontWeight: 'bold', 
          },
        },
        position: 'left', 
        label: {
          formatter: (text) => `${text}mm`,
        },
      },
    },
  };

  return <DualAxes {...config} />;
};

const mapStateToProps = (state:any) => ({
  ...state.global.childComponentState,
});

export default connect(mapStateToProps)(DemoDualAxes);
