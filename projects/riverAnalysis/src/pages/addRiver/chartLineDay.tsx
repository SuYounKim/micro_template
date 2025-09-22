import React, { useEffect, useState } from 'react';
import { Line } from '@ant-design/plots';
import { useIntl } from 'react-intl';
import { connect } from 'react-redux';

export type chartsLine = {
  data: Array<any>;
  height: number;
  width: number;
  max: number;
  min: number;
};
const DemoLine: React.FC<chartsLine> = (props) => {
  const { data, height, width, max, min } = props;
  const intl = useIntl();
  const title = {
    plan: '계획(설정) 수위',
    real: '현재 순위',
  };
  useEffect(() => {
    return () => {};
  }, []);

  const config = {
    data,
    height: height ? height : 150,
    width: width ? width : 225,
    xField: 'ymdhm',
    yField: 'rf',
    autoFit: true,
    legend: false,
    yAxis: {
      // line: { style: { stroke: '#ffd040' } },
      style: { fill: '#ffd040' },
      min: min,
      max: max,
      grid: {
        line: '',
      },
      label: {
        formatter: (text, item, index) => {
          return text + 'm';
        },
      },
    },
    xAxis: {
      line: { style: { stroke: '#ffd040' } },
      label: false,
    },
    color: '#00b3ff',
    tooltip: {
      formatter: (data) => {
        return { name: 'water level', value: data.rf };
      },
    },
  };

  return <Line {...config} />;
};
//react-redux ++++++++
const mapStateToProps = (state: any) => {
  return {
    ...state.global.childComponentState,
  }
}

export default connect(mapStateToProps)(DemoLine)
