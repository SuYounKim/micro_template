import React from 'react';
import { Card, Row, Col, Statistic, Button } from 'antd';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from './store';
import { increment, decrement } from './actions';

interface HomeAppProps {
  onNavigate?: (pageKey: string) => void;
}

const HomeApp: React.FC<HomeAppProps> = ({ onNavigate }) => {
  const dispatch = useDispatch();
  const { count } = useSelector((state: RootState) => state);

  const handleNavigate = () => {
    if (onNavigate) {
      onNavigate('about');
    }
  };

  return (
    <div>
      <Row gutter={16}>
        <Col span={24}>
          <Card title="홈 페이지">
            <p>메인 대시보드입니다.</p>
            
            <Row gutter={16} style={{ marginTop: 20 }}>
              <Col span={8}>
                <Card>
                  <Statistic
                    title="카운터"
                    value={count}
                    valueStyle={{ color: '#3f8600' }}
                  />
                  <div style={{ marginTop: 16 }}>
                    <Button 
                      type="primary" 
                      onClick={() => dispatch(increment())}
                      style={{ marginRight: 8 }}
                    >
                      증가
                    </Button>
                    <Button onClick={() => dispatch(decrement())}>
                      감소
                    </Button>
                  </div>
                </Card>
              </Col>
              
              <Col span={8}>
                <Card>
                  <Statistic
                    title="샘플 데이터"
                    value={1128}
                    valueStyle={{ color: '#cf1322' }}
                    suffix="개"
                  />
                </Card>
              </Col>
              
              <Col span={8}>
                <Card>
                  <Statistic
                    title="활성 사용자"
                    value={93}
                    valueStyle={{ color: '#1890ff' }}
                    suffix="명"
                  />
                </Card>
              </Col>
            </Row>

            <div style={{ marginTop: 20 }}>
              <Button type="default" onClick={handleNavigate}>
                소개 페이지로 이동
              </Button>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default HomeApp;
