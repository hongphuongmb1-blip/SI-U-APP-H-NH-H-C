
import React, { useRef, useEffect, useState } from 'react';
import { useAppStore } from '../state/store';
import { renderScene } from '../core/canvas/renderer';
import { IconMaximize } from './Icons';
import { DrawingTool, Point } from '../types';
import { canvasToWorld, worldToCanvas } from '../core/canvas/viewport';

interface HoveredInfo {
  id: string;
  type: 'point' | 'segment' | 'circle' | 'rightAngle';
  name: string;
  properties: string[];
  cx: number;
  cy: number;
}

const CenterCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { 
    scene, viewport, setViewport, globalStyle, resetView, 
    activeTool, setActiveTool, addPoint, addSegment, addCircle,
    tempPointId, setTempPointId, tempVertexId, setTempVertexId, 
    removeEntity, highlightedEntityIds 
  } = useAppStore();
  
  const [isDragging, setIsDragging] = useState(false);
  const [lastPos, setLastPos] = useState({ x: 0, y: 0 });
  const [mouseWorldPos, setMouseWorldPos] = useState({ x: 0, y: 0 });
  const [snappedPoint, setSnappedPoint] = useState<Point | null>(null);
  const [hoveredInfo, setHoveredInfo] = useState<HoveredInfo | null>(null);

  const updateCanvasSize = () => {
    if (canvasRef.current && containerRef.current) {
      canvasRef.current.width = containerRef.current.clientWidth;
      canvasRef.current.height = containerRef.current.clientHeight;
      draw();
    }
  };

  const draw = () => {
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx && canvasRef.current) {
      renderScene(
        ctx, 
        scene, 
        viewport, 
        globalStyle, 
        canvasRef.current.width, 
        canvasRef.current.height,
        highlightedEntityIds,
        hoveredInfo?.id || null
      );

      // --- Preview for drawing ---
      if (activeTool !== DrawingTool.SELECT && activeTool !== DrawingTool.ERASER) {
        const { x: cx, y: cy } = worldToCanvas(
          snappedPoint ? snappedPoint.x : mouseWorldPos.x,
          snappedPoint ? snappedPoint.y : mouseWorldPos.y,
          viewport, canvasRef.current.width, canvasRef.current.height
        );

        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = snappedPoint ? '#ef4444' : '#3b82f6';
        ctx.fillStyle = snappedPoint ? 'rgba(239, 68, 68, 0.2)' : 'rgba(59, 130, 246, 0.2)';
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.arc(cx, cy, snappedPoint ? 8 : 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        if (tempPointId) {
          const startPt = scene.points.find(p => p.id === tempPointId);
          if (startPt) {
            const start = worldToCanvas(startPt.x, startPt.y, viewport, canvasRef.current.width, canvasRef.current.height);
            if (activeTool === DrawingTool.SEGMENT) {
              ctx.beginPath();
              ctx.moveTo(start.x, start.y);
              ctx.lineTo(cx, cy);
              ctx.stroke();
            } else if (activeTool === DrawingTool.CIRCLE) {
              const radius = Math.hypot(startPt.x - (snappedPoint ? snappedPoint.x : mouseWorldPos.x), startPt.y - (snappedPoint ? snappedPoint.y : mouseWorldPos.y)) * viewport.zoom;
              ctx.beginPath();
              ctx.arc(start.x, start.y, radius, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
        }
        ctx.restore();
      }
    }
  };

  useEffect(() => {
    window.addEventListener('resize', updateCanvasSize);
    updateCanvasSize();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveTool(DrawingTool.SELECT);
        setTempPointId(null);
        setTempVertexId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('resize', updateCanvasSize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    draw();
  }, [scene, viewport, globalStyle, tempPointId, tempVertexId, highlightedEntityIds, mouseWorldPos, snappedPoint, hoveredInfo]);

  const findEntityAt = (cx: number, cy: number) => {
    if (!canvasRef.current) return null;
    const { x: wx, y: wy } = canvasToWorld(cx, cy, viewport, canvasRef.current.width, canvasRef.current.height);
    
    // Points
    const ptThreshold = 18 / viewport.zoom;
    const point = scene.points.find(p => Math.hypot(p.x - wx, p.y - wy) < ptThreshold);
    if (point) return { id: point.id, type: 'point' as const, entity: point };

    // Segments
    const lineThreshold = 10 / viewport.zoom;
    for (const seg of scene.segments) {
      const p1 = scene.points.find(p => p.id === seg.p1);
      const p2 = scene.points.find(p => p.id === seg.p2);
      if (p1 && p2) {
        const L2 = (p2.x - p1.x)**2 + (p2.y - p1.y)**2;
        if (L2 === 0) continue;
        const t = Math.max(0, Math.min(1, ((wx - p1.x) * (p2.x - p1.x) + (wy - p1.y) * (p2.y - p1.y)) / L2));
        const dist = Math.hypot(wx - (p1.x + t * (p2.x - p1.x)), wy - (p1.y + t * (p2.y - p1.y)));
        if (dist < lineThreshold) return { id: seg.id, type: 'segment' as const, entity: seg };
      }
    }

    // Circles
    const circThreshold = 12 / viewport.zoom;
    for (const circ of scene.circles) {
      const center = scene.points.find(p => p.id === circ.center);
      if (center) {
        const distToCenter = Math.hypot(wx - center.x, wy - center.y);
        if (Math.abs(distToCenter - circ.radius) < circThreshold) return { id: circ.id, type: 'circle' as const, entity: circ };
      }
    }

    // Right Angles (click near vertex)
    const raThreshold = 15 / viewport.zoom;
    if (scene.rightAngles) {
      for (const ra of scene.rightAngles) {
        const v = scene.points.find(p => p.id === ra.vertex);
        if (v && Math.hypot(wx - v.x, wy - v.y) < raThreshold) return { id: ra.id, type: 'rightAngle' as const, entity: ra };
      }
    }

    return null;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;

    const { x: wx, y: wy } = canvasToWorld(cx, cy, viewport, rect.width, rect.height);
    setMouseWorldPos({ x: wx, y: wy });

    const snapped = scene.points.find(p => Math.hypot(p.x - wx, p.y - wy) < (15 / viewport.zoom));
    setSnappedPoint(snapped || null);

    if (activeTool === DrawingTool.SELECT) {
      const found = findEntityAt(cx, cy);
      if (found) {
        let name = "";
        let props: string[] = [];
        if (found.type === 'point') {
          const p = found.entity as Point;
          name = `Điểm ${p.name}`;
          props = [`X: ${p.x.toFixed(1)}`, `Y: ${p.y.toFixed(1)}`];
        } else if (found.type === 'segment') {
          const s = found.entity as any;
          const p1 = scene.points.find(p => p.id === s.p1);
          const p2 = scene.points.find(p => p.id === s.p2);
          name = `Đoạn thẳng ${p1?.name}${p2?.name}`;
          if (p1 && p2) {
            const len = Math.hypot(p1.x - p2.x, p1.y - p2.y);
            props = [`Độ dài: ${len.toFixed(2)}`];
          }
        } else if (found.type === 'circle') {
          const c = found.entity as any;
          const center = scene.points.find(p => p.id === c.center);
          name = `Đường tròn (${center?.name}; ${c.radius.toFixed(0)})`;
          props = [`Tâm: ${center?.name}`, `Bán kính: ${c.radius.toFixed(2)}`];
        } else if (found.type === 'rightAngle') {
          const ra = found.entity as any;
          const p1 = scene.points.find(p => p.id === ra.p1);
          const v = scene.points.find(p => p.id === ra.vertex);
          const p2 = scene.points.find(p => p.id === ra.p2);
          name = `Góc vuông tại ${v?.name}`;
          props = [`Các cạnh: ${v?.name}${p1?.name}, ${v?.name}${p2?.name}`];
        }
        setHoveredInfo({
          id: found.id,
          type: found.type,
          name,
          properties: props,
          cx, cy
        });
      } else {
        setHoveredInfo(null);
      }
    } else {
      setHoveredInfo(null);
    }

    if (activeTool === DrawingTool.SELECT && isDragging) {
      const dx = (e.clientX - lastPos.x) / viewport.zoom;
      const dy = (e.clientY - lastPos.y) / viewport.zoom;
      setViewport({ x: viewport.x + dx, y: viewport.y + dy });
      setLastPos({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;

    if (activeTool === DrawingTool.SELECT) {
      setIsDragging(true);
      setLastPos({ x: e.clientX, y: e.clientY });
      return;
    }

    if (activeTool === DrawingTool.ERASER) {
      const entity = findEntityAt(cx, cy);
      if (entity) removeEntity(entity.id, entity.type);
      return;
    }

    const targetPoint = snappedPoint || createPointAt(mouseWorldPos.x, mouseWorldPos.y);

    if (activeTool === DrawingTool.POINT) {
      // Done in createPointAt
    } else if (activeTool === DrawingTool.SEGMENT) {
      if (!tempPointId) {
        setTempPointId(targetPoint.id);
      } else if (tempPointId !== targetPoint.id) {
        addSegment({ id: `S${Date.now()}`, p1: tempPointId, p2: targetPoint.id });
        setTempPointId(null);
      }
    } else if (activeTool === DrawingTool.CIRCLE) {
      if (!tempPointId) {
        setTempPointId(targetPoint.id);
      } else if (tempPointId !== targetPoint.id) {
        const center = scene.points.find(p => p.id === tempPointId);
        if (center) {
          const radius = Math.hypot(center.x - targetPoint.x, center.y - targetPoint.y);
          addCircle({ id: `C${Date.now()}`, center: tempPointId, radius });
        }
        setTempPointId(null);
      }
    }
  };

  const createPointAt = (wx: number, wy: number) => {
    const id = `P${Date.now()}`;
    const name = String.fromCharCode(65 + (scene.points.length % 26));
    const newPoint = { id, name, x: wx, y: wy };
    addPoint(newPoint);
    return newPoint;
  };

  return (
    <div ref={containerRef} className="relative flex-1 bg-zinc-200 overflow-hidden cursor-crosshair">
      <canvas 
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => { setIsDragging(false); setSnappedPoint(null); setHoveredInfo(null); }}
        onWheel={(e) => {
          const scaleFactor = 1.1;
          const newZoom = e.deltaY < 0 ? viewport.zoom * scaleFactor : viewport.zoom / scaleFactor;
          setViewport({ zoom: Math.min(Math.max(newZoom, 0.1), 15) });
        }}
        className="block w-full h-full"
      />
      
      {hoveredInfo && activeTool === DrawingTool.SELECT && (
        <div 
          className="absolute pointer-events-none bg-zinc-900/95 text-white p-3 rounded-xl shadow-2xl border border-zinc-700/50 backdrop-blur-md z-50 animate-in fade-in zoom-in-95 duration-200"
          style={{ 
            left: hoveredInfo.cx + 20, 
            top: hoveredInfo.cy + 20 
          }}
        >
          <div className="flex items-center gap-2 mb-1.5">
            <div className={`w-2 h-2 rounded-full ${
              hoveredInfo.type === 'point' ? 'bg-blue-400' : 
              hoveredInfo.type === 'segment' ? 'bg-green-400' : 
              hoveredInfo.type === 'circle' ? 'bg-purple-400' : 'bg-red-400'
            }`} />
            <h5 className="text-xs font-black uppercase tracking-tight">{hoveredInfo.name}</h5>
          </div>
          <div className="space-y-0.5">
            {hoveredInfo.properties.map((p, idx) => (
              <p key={idx} className="text-[10px] text-zinc-400 font-mono">{p}</p>
            ))}
          </div>
        </div>
      )}

      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <button onClick={resetView} className="p-3 bg-white hover:bg-zinc-100 text-zinc-800 rounded-xl shadow-2xl transition-all border border-zinc-300 active:scale-95">
          <IconMaximize />
        </button>
      </div>

      {activeTool !== DrawingTool.SELECT && (
        <div className="absolute top-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none">
          <div className="px-6 py-2 bg-zinc-900/90 text-white rounded-2xl shadow-2xl text-sm font-bold border border-zinc-700/50 backdrop-blur-md flex items-center gap-4 animate-in fade-in slide-in-from-top-4">
            <div className={`w-3 h-3 rounded-full ${snappedPoint ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 'bg-blue-500 animate-pulse'}`} />
            <span className="min-w-[200px] text-center uppercase tracking-tight">
              {activeTool === DrawingTool.POINT && 'Chấm điểm mới'}
              {activeTool === DrawingTool.SEGMENT && (tempPointId ? 'Chọn điểm cuối' : 'Chọn điểm đầu')}
              {activeTool === DrawingTool.CIRCLE && (tempPointId ? 'Chọn điểm trên vòng' : 'Chọn tâm')}
              {activeTool === DrawingTool.ERASER && 'Chọn vật thể để xóa'}
            </span>
          </div>
        </div>
      )}

      <div className="absolute bottom-4 left-4 flex gap-4 text-[10px] text-zinc-500 font-mono pointer-events-none bg-white/50 backdrop-blur-sm px-3 py-1.5 rounded-xl border border-zinc-300/50">
        <span>X: {mouseWorldPos.x.toFixed(0)}</span>
        <span>Y: {mouseWorldPos.y.toFixed(0)}</span>
        <span className="text-blue-600 font-black">{(viewport.zoom * 100).toFixed(0)}%</span>
      </div>
    </div>
  );
};

export default CenterCanvas;
