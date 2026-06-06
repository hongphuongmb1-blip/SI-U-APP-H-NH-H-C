
import { GeometricScene, ViewportState, AppState } from '../../types';
import { worldToCanvas } from './viewport';

export const renderScene = (
  ctx: CanvasRenderingContext2D,
  scene: GeometricScene,
  vp: ViewportState,
  style: AppState['globalStyle'],
  width: number,
  height: number,
  highlightIds: string[] = [],
  hoverId: string | null = null
) => {
  // Clear canvas
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // Draw Grid (Subtle)
  if (style.showGrid) {
    const gridSize = 50 * vp.zoom;
    const offsetX = (vp.x * vp.zoom) % gridSize;
    const offsetY = (vp.y * vp.zoom) % gridSize;
    const centerX = width / 2 + vp.x * vp.zoom;
    const centerY = height / 2 + vp.y * vp.zoom;

    ctx.beginPath();
    ctx.strokeStyle = '#f8f8f8'; 
    ctx.lineWidth = 0.5;

    for (let x = (width / 2 + offsetX) % gridSize; x < width; x += gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = (height / 2 + offsetY) % gridSize; y < height; y += gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    // Axes
    ctx.beginPath();
    ctx.strokeStyle = '#f1f1f4';
    ctx.lineWidth = 1;
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, height);
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();
  }

  const getPoint = (id: string) => scene.points.find(p => p.id === id);

  const applyStroke = (color?: string, thickness?: number, isHighlighted?: boolean, isHovered?: boolean) => {
    if (isHovered) {
      ctx.strokeStyle = '#ef4444'; 
      ctx.lineWidth = (thickness || style.thickness) + 1.2;
    } else if (isHighlighted) {
      ctx.strokeStyle = '#3b82f6'; 
      ctx.lineWidth = (thickness || style.thickness) + 1.8;
    } else {
      ctx.strokeStyle = color || style.color;
      ctx.lineWidth = thickness || style.thickness;
    }
    
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    if (isHighlighted || isHovered) {
      ctx.shadowBlur = 4;
      ctx.shadowColor = isHovered ? 'rgba(239, 68, 68, 0.15)' : 'rgba(59, 130, 246, 0.15)';
    } else {
      ctx.shadowBlur = 0;
    }
  };

  // 1. Draw Circles First (Background layer)
  scene.circles.forEach(circle => {
    const center = getPoint(circle.center);
    if (!center) return;
    const { x, y } = worldToCanvas(center.x, center.y, vp, width, height);
    const radius = Math.abs(circle.radius * vp.zoom);
    const isHighlighted = highlightIds.includes(circle.id);
    const isHovered = hoverId === circle.id;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    applyStroke(circle.color, circle.thickness, isHighlighted, isHovered);
    ctx.stroke();
    
    if (style.fillArea || isHighlighted || isHovered) {
      ctx.fillStyle = isHovered 
        ? 'rgba(239, 68, 68, 0.01)' 
        : (isHighlighted ? 'rgba(59, 130, 246, 0.03)' : (circle.color || style.color) + '03');
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  });

  // 2. Draw Segments
  scene.segments.forEach(seg => {
    const p1 = getPoint(seg.p1);
    const p2 = getPoint(seg.p2);
    if (!p1 || !p2) return;

    const start = worldToCanvas(p1.x, p1.y, vp, width, height);
    const end = worldToCanvas(p2.x, p2.y, vp, width, height);
    const isHighlighted = highlightIds.includes(seg.id);
    const isHovered = hoverId === seg.id;

    ctx.beginPath();
    if (seg.dashed || style.isDashed) {
      ctx.setLineDash([4, 6]);
    } else {
      ctx.setLineDash([]);
    }
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    applyStroke(seg.color, seg.thickness, isHighlighted, isHovered);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;
  });

  // 3. Draw Right Angles (On top of lines)
  if (scene.rightAngles) {
    scene.rightAngles.forEach(ra => {
      const p1 = getPoint(ra.p1);
      const v = getPoint(ra.vertex);
      const p2 = getPoint(ra.p2);
      if (!p1 || !v || !p2) return;

      const v_c = worldToCanvas(v.x, v.y, vp, width, height);
      const p1_c = worldToCanvas(p1.x, p1.y, vp, width, height);
      const p2_c = worldToCanvas(p2.x, p2.y, vp, width, height);

      const dx1 = p1_c.x - v_c.x;
      const dy1 = p1_c.y - v_c.y;
      const dx2 = p2_c.x - v_c.x;
      const dy2 = p2_c.y - v_c.y;

      const len1 = Math.hypot(dx1, dy1);
      const len2 = Math.hypot(dx2, dy2);
      if (len1 === 0 || len2 === 0) return;

      const size = (ra.size || 10) * vp.zoom;
      const ux1 = dx1 / len1;
      const uy1 = dy1 / len1;
      const ux2 = dx2 / len2;
      const uy2 = dy2 / len2;

      ctx.save();
      ctx.beginPath();
      ctx.lineWidth = 1;
      ctx.strokeStyle = ra.dashed ? '#a1a1aa' : '#18181b';
      ctx.moveTo(v_c.x + ux1 * size, v_c.y + uy1 * size);
      ctx.lineTo(v_c.x + ux1 * size + ux2 * size, v_c.y + uy1 * size + uy2 * size);
      ctx.lineTo(v_c.x + ux2 * size, v_c.y + uy2 * size);
      ctx.stroke();
      ctx.restore();
    });
  }

  // 4. Draw Points & Labels (Last - Highest priority)
  scene.points.forEach(point => {
    const { x, y } = worldToCanvas(point.x, point.y, vp, width, height);
    const isHighlighted = highlightIds.includes(point.id);
    const isHovered = hoverId === point.id;

    // Draw selection halo
    if (isHighlighted || isHovered) {
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fillStyle = isHovered ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.12)';
      ctx.fill();
    }

    // Draw Point Marker
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = isHovered ? '#ef4444' : (isHighlighted ? '#3b82f6' : '#18181b');
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 0.5;
    ctx.stroke();

    // DRAW LABEL WITH MASK
    const label = point.name;
    const fontSize = 18;
    ctx.font = `italic bold ${fontSize}px "Times New Roman", serif`;
    const textMetrics = ctx.measureText(label);
    
    // Calculate Label Position (Increased offset to avoid "sticking")
    // Offset label to top-right diagonal
    const labelX = x + 12;
    const labelY = y - 8;

    // 1. Draw Opaque Mask (Clear lines passing behind text)
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'; // High opacity white
    ctx.shadowBlur = 4;
    ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
    // Rect for background padding around letter
    ctx.fillRect(
      labelX - 2, 
      labelY - fontSize + 2, 
      textMetrics.width + 4, 
      fontSize
    );
    ctx.restore();

    // 2. Draw Text
    ctx.fillStyle = isHovered ? '#b91c1c' : (isHighlighted ? '#1d4ed8' : '#18181b');
    ctx.fillText(label, labelX, labelY);
  });
};
