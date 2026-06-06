
import { ViewportState } from '../../types';

export const worldToCanvas = (wx: number, wy: number, vp: ViewportState, width: number, height: number) => {
  const centerX = width / 2;
  const centerY = height / 2;
  return {
    x: centerX + (wx + vp.x) * vp.zoom,
    y: centerY + (wy + vp.y) * vp.zoom
  };
};

export const canvasToWorld = (cx: number, cy: number, vp: ViewportState, width: number, height: number) => {
  const centerX = width / 2;
  const centerY = height / 2;
  return {
    x: (cx - centerX) / vp.zoom - vp.x,
    y: (cy - centerY) / vp.zoom - vp.y
  };
};
