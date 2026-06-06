
import React from 'react';
import { useAppStore } from '../state/store';
import { DrawingTool } from '../types';
import { IconMouse, IconPoint, IconLine, IconCircle, IconEraser, IconClear, IconUndo } from './Icons';

const RightPanel: React.FC = () => {
  const { 
    globalStyle, updateGlobalStyle, 
    activeTool, setActiveTool, clearScene, undo, history
  } = useAppStore();

  const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#a855f7', '#18181b'];

  const tools = [
    { id: DrawingTool.SELECT, icon: <IconMouse />, label: 'Di chuyển' },
    { id: DrawingTool.POINT, icon: <IconPoint />, label: 'Điểm' },
    { id: DrawingTool.SEGMENT, icon: <IconLine />, label: 'Đoạn thẳng' },
    { id: DrawingTool.CIRCLE, icon: <IconCircle />, label: 'Đường tròn' },
    { id: DrawingTool.ERASER, icon: <IconEraser />, label: 'Xóa' },
  ];

  return (
    <div className="flex flex-col h-full p-4 bg-zinc-900 text-zinc-100 border-l border-zinc-800 w-72 shrink-0">
      <h2 className="text-sm font-bold mb-4 uppercase tracking-wider text-zinc-500">Công cụ vẽ</h2>
      
      <div className="grid grid-cols-5 gap-2 mb-4">
        {tools.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTool(t.id)}
            title={t.label}
            className={`aspect-square flex flex-col items-center justify-center rounded-lg transition-all border ${
              activeTool === t.id 
                ? 'bg-blue-600 border-blue-400 text-white shadow-[0_0_10px_rgba(37,99,235,0.4)]' 
                : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'
            }`}
          >
            {t.icon}
          </button>
        ))}
      </div>

      <div className="flex gap-2 mb-6">
        <button 
          onClick={undo}
          disabled={history.length === 0}
          className="flex-1 flex items-center justify-center gap-2 py-2 bg-indigo-900/30 hover:bg-indigo-800/40 text-indigo-400 border border-indigo-900/50 rounded-lg text-xs font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <IconUndo />
          QUAY LẠI
        </button>
        <button 
          onClick={() => { if(confirm('Bạn có chắc muốn xóa sạch bản vẽ?')) clearScene() }}
          className="flex-1 flex items-center justify-center gap-2 py-2 bg-red-950/30 hover:bg-red-900/40 text-red-400 border border-red-900/50 rounded-lg text-xs font-bold transition-all"
        >
          <IconClear />
          XÓA HẾT
        </button>
      </div>

      <div className="h-[1px] bg-zinc-800 mb-6" />

      <h2 className="text-sm font-bold mb-4 uppercase tracking-wider text-zinc-500">Hệ thống</h2>
      <div className="space-y-4 mb-6">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-zinc-400">Hiển thị lưới</label>
          <button 
            onClick={() => updateGlobalStyle({ showGrid: !globalStyle.showGrid })}
            className={`w-10 h-5 rounded-full transition-colors relative ${globalStyle.showGrid ? 'bg-blue-600' : 'bg-zinc-700'}`}
          >
            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${globalStyle.showGrid ? 'left-6' : 'left-1'}`} />
          </button>
        </div>
      </div>

      <div className="h-[1px] bg-zinc-800 mb-6" />

      <h2 className="text-sm font-bold mb-4 uppercase tracking-wider text-zinc-500">Tùy chỉnh nét</h2>
      <div className="space-y-6 overflow-y-auto pr-1">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-xs font-semibold text-zinc-400">Độ dày nét</label>
            <span className="text-[10px] font-mono text-blue-400">{globalStyle.thickness}px</span>
          </div>
          <input 
            type="range" min="1" max="10" step="0.5"
            value={globalStyle.thickness}
            onChange={(e) => updateGlobalStyle({ thickness: parseFloat(e.target.value) })}
            className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>

        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-zinc-400">Nét đứt</label>
          <button 
            onClick={() => updateGlobalStyle({ isDashed: !globalStyle.isDashed })}
            className={`w-10 h-5 rounded-full transition-colors relative ${globalStyle.isDashed ? 'bg-blue-600' : 'bg-zinc-700'}`}
          >
            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${globalStyle.isDashed ? 'left-6' : 'left-1'}`} />
          </button>
        </div>

        <div className="space-y-3">
          <label className="text-xs font-semibold text-zinc-400">Màu sắc</label>
          <div className="grid grid-cols-6 gap-2">
            {colors.map(c => (
              <button 
                key={c}
                onClick={() => updateGlobalStyle({ color: c })}
                className={`w-full aspect-square rounded-md border-2 transition-all ${
                  globalStyle.color === c ? 'border-white scale-110 shadow-lg' : 'border-transparent'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RightPanel;
