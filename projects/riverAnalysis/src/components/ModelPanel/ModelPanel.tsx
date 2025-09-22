import React, { useEffect, useState, PropsWithChildren } from 'react';
import { createPortal } from 'react-dom';

interface ModelPanelProps extends PropsWithChildren {
  container?: string;  // 부모로부터 전달받은 container ID
}

const ModelPanel: React.FC<ModelPanelProps> = ({ children, container = 'model-panel-root' }) => {
  const [mountPoint, setMountPoint] = useState<HTMLElement | null>(null);

  useEffect(() => {
    let modelPanelRoot = document.getElementById(container);
    if (!modelPanelRoot) {
      modelPanelRoot = document.createElement('div');
      modelPanelRoot.id = container;
      document.body.appendChild(modelPanelRoot);
    }
    setMountPoint(modelPanelRoot);

    return () => {
      if (modelPanelRoot && modelPanelRoot.parentNode && container !== 'model-panel-root') {
        modelPanelRoot.parentNode.removeChild(modelPanelRoot);
      }
    };
  }, [container]);

  if (!mountPoint) return null;

  return createPortal(
    <div className="model-panel">
      {children}
    </div>,
    mountPoint
  );
};

export default ModelPanel;