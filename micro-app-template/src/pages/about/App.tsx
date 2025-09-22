import React from 'react';
import { Card, Descriptions, Tag, Space } from 'antd';

const AboutApp: React.FC = () => {
  return (
    <div>
      <Card title="소개 페이지">
        <p>애플리케이션에 대한 정보입니다.</p>
        
        <Descriptions title="애플리케이션 정보" bordered column={1}>
          <Descriptions.Item label="앱 이름">
            Module Federation 마이크로 앱 템플릿
          </Descriptions.Item>
          <Descriptions.Item label="버전">
            1.0.0
          </Descriptions.Item>
          <Descriptions.Item label="설명">
            Module Federation 마이크로 앱 템플릿
          </Descriptions.Item>
          <Descriptions.Item label="기술 스택">
            <Space wrap>
              <Tag color="blue">React</Tag>
              <Tag color="green">TypeScript</Tag>
              <Tag color="orange">Ant Design</Tag>
              <Tag color="purple">Redux</Tag>
              <Tag color="cyan">Module Federation</Tag>
            </Space>
          </Descriptions.Item>
          <Descriptions.Item label="개발자">
            Developer
          </Descriptions.Item>
        </Descriptions>

        <div style={{ marginTop: 20 }}>
          <h3>주요 기능</h3>
          <ul>
            <li>Module Federation을 통한 마이크로 프론트엔드 아키텍처</li>
            <li>React 18 + TypeScript 기반</li>
            <li>Ant Design UI 컴포넌트</li>
            <li>다국어 지원 (i18n)</li>
            <li>Redux 상태 관리</li>
            <li>Webpack 5 + Babel 설정</li>
          </ul>
        </div>
      </Card>
    </div>
  );
};

export default AboutApp;
