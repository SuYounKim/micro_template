import React, { useEffect, useState } from 'react';
import { Card, Button, Space, Input, Select, Switch, message, Row, Col, Statistic } from 'antd';
import { EnvironmentOutlined, PlusOutlined, DeleteOutlined, EyeOutlined, EyeInvisibleOutlined } from '@ant-design/icons';
import * as Cesium from '@cesiumgs/cesium-analytics'

interface MapAppProps {
  cesiumView?: any;
}

interface Marker {
  id: string;
  name: string;
  longitude: number;
  latitude: number;
  height: number;
  description: string;
  visible: boolean;
}

const MapApp: React.FC<MapAppProps> = ({ cesiumView }) => {
  const [markers, setMarkers] = useState<Marker[]>([]);
  const [isCesiumReady, setIsCesiumReady] = useState(false);
  const [selectedMarker, setSelectedMarker] = useState<string | null>(null);
  const [isPickMode, setIsPickMode] = useState(false);
  const [pickModeCounter, setPickModeCounter] = useState(0);

  // Cesium Viewer 상태 확인
  useEffect(() => {
    if (cesiumView) {
      console.log('Cesium Viewer received:', cesiumView);
      setIsCesiumReady(true);
      message.success('Cesium Viewer가 성공적으로 연결되었습니다!');
    } else {
      console.warn('Cesium Viewer가 전달되지 않았습니다. (Standalone 모드에서는 정상입니다)');
      // Standalone 모드에서는 경고 메시지를 표시하지 않음
    }
  }, [cesiumView]);

  // 마커 삭제
  const removeMarker = (markerId: string) => {
    // Cesium이 준비된 경우 실제 엔티티 제거
    if (isCesiumReady && cesiumView) {
      try {
        const entity = cesiumView.entities.getById(markerId);
        if (entity) {
          cesiumView.entities.remove(entity);
        }
        message.success('마커가 지도에서 삭제되었습니다.');
      } catch (error) {
        console.error('마커 삭제 중 오류:', error);
        message.error('마커 삭제에 실패했습니다.');
        return;
      }
    } else {
      message.info('마커가 시뮬레이션 모드에서 삭제되었습니다.');
    }

    setMarkers(prev => prev.filter(m => m.id !== markerId));
  };

  // 마커 가시성 토글
  const toggleMarkerVisibility = (markerId: string) => {
    // Cesium이 준비된 경우 실제 엔티티 가시성 변경
    if (isCesiumReady && cesiumView) {
      try {
        const entity = cesiumView.entities.getById(markerId);
        if (entity) {
          entity.show = !entity.show;
        }
      } catch (error) {
        console.error('마커 가시성 토글 중 오류:', error);
        message.error('마커 가시성 변경에 실패했습니다.');
        return;
      }
    }

    setMarkers(prev => 
      prev.map(m => 
        m.id === markerId ? { ...m, visible: !m.visible } : m
      )
    );
  };

  // 마커로 카메라 이동
  const flyToMarker = (marker: Marker) => {
    if (isCesiumReady && cesiumView) {
      try {
        // Cesium API가 완전히 로드되었는지 확인
        if (!Cesium) {
          console.warn('Cesium API가 완전히 로드되지 않았습니다.');
          setSelectedMarker(marker.id);
          message.info(`"${marker.name}"이 선택되었습니다. (Cesium API 로드 불완전)`);
        } else {
          // 엔티티를 직접 찾아서 flyTo
          const entity = cesiumView.entities.getById(marker.id);
          
          if (entity) {
            // 엔티티의 bounding sphere를 사용하여 flyTo
            cesiumView.flyTo(entity, {
              duration: 2.0,
              offset: new Cesium.HeadingPitchRange(0, Cesium.Math.toRadians(-30), 300)
            });
            
            setSelectedMarker(marker.id);
            message.success(`"${marker.name}"으로 카메라가 이동했습니다.`);
          } else {
            // 엔티티를 찾을 수 없는 경우 좌표로 이동
            const cameraPosition = Cesium.Cartesian3.fromDegrees(marker.longitude, marker.latitude, 1500);
            
            cesiumView.camera.flyTo({
              destination: cameraPosition,
              orientation: {
                heading: 0.0,
                pitch: Cesium.Math.toRadians(-30),
                roll: 0.0
              },
              duration: 2.0
            });
            
            setSelectedMarker(marker.id);
            message.success(`"${marker.name}"으로 카메라가 이동했습니다. (좌표 기반)`);
          }
        }
      } catch (error) {
        console.error('카메라 이동 중 오류:', error);
        message.error('카메라 이동에 실패했습니다.');
      }
    } else {
      setSelectedMarker(marker.id);
      message.info(`"${marker.name}"이 선택되었습니다. (시뮬레이션 모드에서는 카메라 이동이 불가능합니다)`);
    }
  };

  // 모든 마커 제거
  const clearAllMarkers = () => {
    // Cesium이 준비된 경우 실제 엔티티 제거
    if (isCesiumReady && cesiumView) {
      try {
        cesiumView.entities.removeAll();
        message.success('모든 마커가 지도에서 제거되었습니다.');
      } catch (error) {
        console.error('마커 전체 삭제 중 오류:', error);
        message.error('마커 전체 삭제에 실패했습니다.');
        return;
      }
    } else {
      message.info('모든 마커가 시뮬레이션 모드에서 제거되었습니다.');
    }

    setMarkers([]);
    setSelectedMarker(null);
  };

  // Pick 모드 토글
  const togglePickMode = () => {
    if (!isCesiumReady || !cesiumView) {
      message.error('Cesium Viewer가 준비되지 않았습니다.');
      return;
    }

    setIsPickMode(prev => !prev);
    if (!isPickMode) {
      message.info('지도 클릭 모드가 활성화되었습니다. 지도를 클릭하여 마커를 추가하세요.');
    } else {
      message.info('지도 클릭 모드가 비활성화되었습니다.');
    }
  };

  // 뷰어 정보 상태
  const [viewerInfo, setViewerInfo] = useState<{
    longitude: string;
    latitude: string;
    height: string;
  } | null>(null);

  // 뷰어 정보 업데이트 함수
  const updateViewerInfo = () => {
    if (!isCesiumReady || !cesiumView) {
      setViewerInfo(null);
      return;
    }

    try {
      // Cesium 객체와 필요한 메서드들이 존재하는지 확인
      if (!Cesium || !Cesium.Cartographic || !Cesium.Cartographic.fromCartesian || !Cesium.Math || !Cesium.Math.toDegrees) {
        console.warn('Cesium API가 완전히 로드되지 않았습니다.');
        setViewerInfo(null);
        return;
      }

      const camera = cesiumView.camera;
      const position = camera.position;
      const cartographic = Cesium.Cartographic.fromCartesian(position);
      
      setViewerInfo({
        longitude: Cesium.Math.toDegrees(cartographic.longitude).toFixed(6),
        latitude: Cesium.Math.toDegrees(cartographic.latitude).toFixed(6),
        height: cartographic.height.toFixed(2)
      });
    } catch (error) {
      console.warn('Cesium 정보를 가져올 수 없습니다:', error);
      setViewerInfo(null);
    }
  };

  // Cesium이 준비되면 뷰어 정보 업데이트
  useEffect(() => {
    if (isCesiumReady) {
      updateViewerInfo();
      // 주기적으로 뷰어 정보 업데이트 (선택사항)
      const interval = setInterval(updateViewerInfo, 1000);
      return () => clearInterval(interval);
    }
  }, [isCesiumReady, cesiumView]);

  // 지도 클릭 이벤트 핸들러
  useEffect(() => {
    if (!isCesiumReady || !cesiumView || !isPickMode) {
      return;
    }

    const handleMapClick = (event: any) => {
      if (!isPickMode) return;

      try {
        // 클릭한 위치의 좌표를 가져옴 (여러 방법 시도)
        let pickedPosition = cesiumView.camera.pickEllipsoid(event.position, cesiumView.scene.globe.ellipsoid);
        
        // 첫 번째 방법이 실패하면 다른 방법 시도
        if (!pickedPosition) {
          const ray = cesiumView.camera.getPickRay(event.position);
          if (ray) {
            pickedPosition = cesiumView.scene.globe.pick(ray, cesiumView.scene);
          }
        }
        
        if (pickedPosition) {
          // Cartesian3을 지리적 좌표로 변환
          const cartographic = Cesium.Cartographic.fromCartesian(pickedPosition);
          const longitude = Cesium.Math.toDegrees(cartographic.longitude);
          const latitude = Cesium.Math.toDegrees(cartographic.latitude);
          const height = 0; // 지면 높이로 고정

          // 자동으로 마커 이름 생성
          const markerName = `마커 ${markers.length + 1}`;
          
          // 마커 생성
          const marker: Marker = {
            id: Date.now().toString(),
            name: markerName,
            longitude: longitude,
            latitude: latitude,
            height: height,
            description: `위도: ${latitude.toFixed(6)}, 경도: ${longitude.toFixed(6)}, 높이: ${height.toFixed(2)}m`,
            visible: true
          };

          // Cesium에 엔티티 추가
          if (Cesium && Cesium.Cartesian3 && Cesium.Cartesian3.fromDegrees) {
            const entity = cesiumView.entities.add({
              id: marker.id,
              name: marker.name,
              position: Cesium.Cartesian3.fromDegrees(marker.longitude, marker.latitude, marker.height),
              point: {
                pixelSize: 12,
                color: Cesium.Color.YELLOW,
                outlineColor: Cesium.Color.BLACK,
                outlineWidth: 2,
                heightReference: Cesium.HeightReference.CLAMP_TO_GROUND
              },
              label: {
                text: marker.name,
                font: '12pt sans-serif',
                pixelOffset: new Cesium.Cartesian2(0, -60),
                fillColor: Cesium.Color.WHITE,
                outlineColor: Cesium.Color.BLACK,
                outlineWidth: 2,
                style: Cesium.LabelStyle.FILL_AND_OUTLINE,
                heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
                verticalOrigin: Cesium.VerticalOrigin.BOTTOM
              },
              description: marker.description
            });

            message.success(`"${marker.name}"이 지도에 추가되었습니다.`);
          } else {
            message.info(`"${marker.name}"이 시뮬레이션 모드에서 추가되었습니다.`);
          }

          setMarkers(prev => [...prev, marker]);
          setPickModeCounter(prev => prev + 1);
        }
      } catch (error) {
        console.error('지도 클릭 처리 중 오류:', error);
        message.error('마커 추가에 실패했습니다.');
      }
    };

    // 이벤트 리스너 등록
    cesiumView.cesiumWidget.screenSpaceEventHandler.setInputAction(handleMapClick, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    // 클린업 함수
    return () => {
      if (cesiumView && cesiumView.cesiumWidget && cesiumView.cesiumWidget.screenSpaceEventHandler) {
        cesiumView.cesiumWidget.screenSpaceEventHandler.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_CLICK);
      }
    };
  }, [isCesiumReady, cesiumView, isPickMode, markers.length]);

  return (
    <div>
      <Row gutter={16}>
        {/* Cesium 상태 및 정보 */}
        <Col span={24}>
          <Card 
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: isCesiumReady ? '#52c41a' : '#1890ff'
                }} />
                <span>지도 상태</span>
              </div>
            } 
            style={{ marginBottom: 16 }}
          >
            <Row gutter={[16, 8]} justify="space-around" style={{ display: 'flex', justifyContent: 'space-around' }}>
              <Col>
                <Statistic
                  title="연결 상태"
                  value={isCesiumReady ? "연결됨" : "Standalone"}
                  valueStyle={{ 
                    color: isCesiumReady ? '#52c41a' : '#1890ff',
                    fontSize: '16px'
                  }}
                />
              </Col>
              <Col>
                <Statistic
                  title="총 마커"
                  value={markers.length}
                  valueStyle={{ color: '#1890ff', fontSize: '16px' }}
                />
              </Col>
              <Col>
                <Statistic
                  title="표시 중"
                  value={markers.filter(m => m.visible).length}
                  valueStyle={{ color: '#52c41a', fontSize: '16px' }}
                />
              </Col>
            </Row>
            
            {/* Pick 모드 상태 */}
            {isPickMode && (
              <div style={{ 
                marginTop: 16, 
                padding: '12px 16px', 
                backgroundColor: '#f6ffed', 
                border: '2px solid #b7eb8f',
                borderRadius: '8px',
                textAlign: 'center'
              }}>
                <div style={{ 
                  color: '#389e0d', 
                  fontWeight: 'bold',
                  fontSize: '16px',
                  marginBottom: '4px'
                }}>
                  🎯 지도 클릭 모드 활성화
                </div>
                <div style={{ color: '#389e0d', fontSize: '14px' }}>
                  지도를 클릭하여 마커를 추가하세요 (추가된 마커: {pickModeCounter}개)
                </div>
              </div>
            )}
            
            {viewerInfo && (
              <div style={{ 
                marginTop: 16,
                padding: '12px',
                backgroundColor: '#f0f9ff',
                border: '1px solid #91d5ff',
                borderRadius: '6px'
              }}>
                <h4 style={{ margin: '0 0 8px 0', color: '#0958d9' }}>📍 현재 카메라 위치</h4>
                <Row gutter={16} style={{ display: 'flex', justifyContent: 'space-around' }}>
                  <Col span={8}>
                    <div style={{ fontSize: '12px', color: '#666' }}>경도</div>
                    <div style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{viewerInfo.longitude}°</div>
                  </Col>
                  <Col span={8}>
                    <div style={{ fontSize: '12px', color: '#666' }}>위도</div>
                    <div style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{viewerInfo.latitude}°</div>
                  </Col>
                  <Col span={8}>
                    <div style={{ fontSize: '12px', color: '#666' }}>높이</div>
                    <div style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{viewerInfo.height}m</div>
                  </Col>
                </Row>
              </div>
            )}
          </Card>
        </Col>

        {/* 마커 추가 */}
        <Col span={12}>
          <Card 
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <EnvironmentOutlined style={{ color: '#1890ff' }} />
                <span>마커 추가</span>
              </div>
            } 
            style={{ marginBottom: 16 }}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              {/* Pick 모드 버튼 */}
              <Button 
                type={isPickMode ? "primary" : "default"}
                icon={<EnvironmentOutlined />}
                onClick={togglePickMode}
                block
                size="large"
                style={{ 
                  backgroundColor: isPickMode ? '#52c41a' : '#1890ff',
                  borderColor: isPickMode ? '#52c41a' : '#1890ff',
                  height: '48px',
                  fontSize: '16px',
                  fontWeight: 'bold'
                }}
              >
                {isPickMode ? '🎯 지도 클릭 모드 (클릭하여 비활성화)' : '📍 지도 클릭 모드 활성화'}
              </Button>
              
              <div style={{ 
                padding: '16px', 
                backgroundColor: isPickMode ? '#f6ffed' : '#f0f9ff', 
                border: `2px solid ${isPickMode ? '#b7eb8f' : '#91d5ff'}`,
                borderRadius: '8px',
                fontSize: '14px',
                color: isPickMode ? '#389e0d' : '#0958d9',
                textAlign: 'center',
                fontWeight: '500'
              }}>
                {isPickMode 
                  ? '🎯 지도를 클릭하여 마커를 추가하세요!' 
                  : '📍 지도 클릭 모드를 활성화한 후 지도를 클릭하여 마커를 추가하세요.'
                }
              </div>

              {/* 사용법 안내 */}
              <div style={{
                padding: '12px',
                backgroundColor: '#fafafa',
                border: '1px solid #d9d9d9',
                borderRadius: '6px',
                fontSize: '12px',
                color: '#666'
              }}>
                <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>💡 사용법:</div>
                <div>1. 지도 클릭 모드를 활성화하세요</div>
                <div>2. 지도에서 원하는 위치를 클릭하세요</div>
                <div>3. 자동으로 마커가 생성됩니다</div>
              </div>
            </Space>
          </Card>
        </Col>

        {/* 마커 관리 */}
        <Col span={12}>
          <Card 
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <DeleteOutlined style={{ color: '#ff4d4f' }} />
                <span>마커 관리</span>
                <span style={{ 
                  fontSize: '12px', 
                  color: '#666', 
                  fontWeight: 'normal',
                  marginLeft: '8px'
                }}>
                  ({markers.length}개)
                </span>
              </div>
            }
            extra={
              <Button 
                danger 
                icon={<DeleteOutlined />} 
                onClick={clearAllMarkers}
                disabled={markers.length === 0}
                size="small"
              >
                모두 삭제
              </Button>
            }
            style={{ marginBottom: 16 }}
          >
            <div style={{ maxHeight: 300, overflowY: 'auto' }}>
              {markers.length === 0 ? (
                <div style={{ 
                  textAlign: 'center', 
                  color: '#999', 
                  padding: '40px 20px',
                  backgroundColor: '#fafafa',
                  borderRadius: '6px',
                  border: '1px dashed #d9d9d9'
                }}>
                  <EnvironmentOutlined style={{ fontSize: '24px', marginBottom: '8px', display: 'block' }} />
                  <div>추가된 마커가 없습니다</div>
                  <div style={{ fontSize: '12px', marginTop: '4px' }}>
                    지도 클릭 모드를 활성화하여 마커를 추가하세요
                  </div>
                </div>
              ) : (
                <Space direction="vertical" style={{ width: '100%' }}>
                  {markers.map(marker => (
                    <Card 
                      key={marker.id} 
                      size="small"
                      style={{ 
                        backgroundColor: selectedMarker === marker.id ? '#e6f7ff' : '#fff',
                        border: selectedMarker === marker.id ? '2px solid #1890ff' : '1px solid #d9d9d9',
                        borderRadius: '8px',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <Row justify="space-between" align="middle">
                        <Col flex="auto">
                          <div>
                            <div style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '8px',
                              marginBottom: '4px'
                            }}>
                              <EnvironmentOutlined style={{ color: '#52c41a' }} />
                              <strong style={{ fontSize: '14px' }}>{marker.name}</strong>
                              {!marker.visible && (
                                <span style={{ 
                                  fontSize: '10px', 
                                  color: '#ff4d4f',
                                  backgroundColor: '#fff2f0',
                                  padding: '2px 6px',
                                  borderRadius: '4px'
                                }}>
                                  숨김
                                </span>
                              )}
                            </div>
                            <div style={{ 
                              fontSize: '11px', 
                              color: '#666',
                              backgroundColor: '#f5f5f5',
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontFamily: 'monospace'
                            }}>
                              📍 {marker.longitude.toFixed(6)}°, {marker.latitude.toFixed(6)}°, {marker.height.toFixed(2)}m
                            </div>
                          </div>
                        </Col>
                        <Col>
                          <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                            <Button
                              size="small"
                              icon={marker.visible ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                              onClick={() => toggleMarkerVisibility(marker.id)}
                              title={marker.visible ? '숨기기' : '보이기'}
                              style={{ minWidth: '32px' }}
                            />
                            <Button
                              size="small"
                              onClick={() => flyToMarker(marker)}
                              title="이동"
                              style={{ minWidth: '32px' }}
                            >
                              📍
                            </Button>
                            <Button
                              size="small"
                              danger
                              icon={<DeleteOutlined />}
                              onClick={() => removeMarker(marker.id)}
                              title="삭제"
                              style={{ minWidth: '32px' }}
                            />
                          </div>
                        </Col>
                      </Row>
                    </Card>
                  ))}
                </Space>
              )}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default MapApp;
