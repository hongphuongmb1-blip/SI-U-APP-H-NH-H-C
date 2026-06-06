
import React, { useMemo, useEffect } from 'react';
import { useAppStore } from '../state/store';
import { IconLightbulb, IconChevronRight, IconCheck } from './Icons';

const BottomExplain: React.FC = () => {
  const { explanation, scene, setHighlightedEntityIds, activeStepIndex, setActiveStepIndex } = useAppStore();

  // Phân tách lời giải thành các bước (dựa trên 1., 2., 3. hoặc Lời bình)
  const steps = useMemo(() => {
    if (!explanation) return [];
    const regex = /(?:\n|^)(?=\d+\.|\w+\s\d+:?|Bước\s\d+|Lời\s+bình:)/g;
    return explanation.split(regex).filter(s => s.trim().length > 0);
  }, [explanation]);

  // Tìm các ID thực thể được nhắc đến trong text để highlight
  const getEntityIdsFromText = (text: string) => {
    const ids: Set<string> = new Set();
    
    scene.points.forEach(p => {
      const regex = new RegExp(`\\b${p.name}\\b`, 'g');
      if (regex.test(text)) ids.add(p.id);
    });

    scene.segments.forEach(s => {
      const p1 = scene.points.find(p => p.id === s.p1)?.name;
      const p2 = scene.points.find(p => p.id === s.p2)?.name;
      if (p1 && p2) {
        const regex1 = new RegExp(`\\b${p1}${p2}\\b`, 'g');
        const regex2 = new RegExp(`\\b${p2}${p1}\\b`, 'g');
        if (regex1.test(text) || regex2.test(text)) ids.add(s.id);
      }
    });

    scene.circles.forEach(c => {
      const center = scene.points.find(p => p.id === c.center)?.name;
      if (center) {
        const regex = new RegExp(`\\b${center}\\b`, 'g');
        if (regex.test(text)) ids.add(c.id);
      }
    });

    return Array.from(ids);
  };

  useEffect(() => {
    if (steps.length > 0) {
      const currentText = steps[activeStepIndex];
      const ids = getEntityIdsFromText(currentText);
      setHighlightedEntityIds(ids);
    } else {
      setHighlightedEntityIds([]);
    }
  }, [activeStepIndex, steps, scene]);

  const renderRichText = (text: string) => {
    const pointNames = scene.points.map(p => p.name);
    const segmentNames: string[] = [];
    scene.segments.forEach(s => {
      const p1 = scene.points.find(p => p.id === s.p1)?.name;
      const p2 = scene.points.find(p => p.id === s.p2)?.name;
      if (p1 && p2) segmentNames.push(p1 + p2, p2 + p1);
    });

    const allNames = [...pointNames, ...segmentNames].sort((a, b) => b.length - a.length);
    if (allNames.length === 0) return text;

    const regex = new RegExp(`\\b(${allNames.join('|')})\\b`, 'g');
    const parts = text.split(regex);

    return parts.map((part, i) => {
      const name = part;
      const point = scene.points.find(p => p.name === name);
      if (point) {
        return (
          <span 
            key={i}
            onMouseEnter={() => setHighlightedEntityIds([point.id])}
            onMouseLeave={() => setHighlightedEntityIds(getEntityIdsFromText(steps[activeStepIndex] || ""))}
            className="text-blue-700 font-bold border-b border-blue-200 cursor-help transition-colors"
          >
            {part}
          </span>
        );
      }
      const segment = scene.segments.find(s => {
        const p1Name = scene.points.find(p => p.id === s.p1)?.name;
        const p2Name = scene.points.find(p => p.id === s.p2)?.name;
        if (!p1Name || !p2Name) return false;
        return (p1Name + p2Name === name || p2Name + p1Name === name);
      });
      if (segment) {
        return (
          <span 
            key={i}
            onMouseEnter={() => setHighlightedEntityIds([segment.id])}
            onMouseLeave={() => setHighlightedEntityIds(getEntityIdsFromText(steps[activeStepIndex] || ""))}
            className="text-indigo-800 font-bold border-b border-indigo-200 cursor-help transition-colors"
          >
            {part}
          </span>
        );
      }
      return part;
    });
  };

  return (
    <div className="h-80 bg-white border-t border-zinc-200 flex flex-col p-4 shadow-2xl relative">
      <div className="flex justify-between items-center mb-4 px-2 shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-zinc-100 px-4 py-1.5 rounded-full border border-zinc-200">
            <div className="w-2 h-2 rounded-full bg-blue-600" />
            <h3 className="text-[11px] font-black text-zinc-800 uppercase tracking-widest">
              LỜI GIẢI CHI TIẾT VVIP
            </h3>
          </div>
          
          {steps.length > 0 && (
            <div className="flex gap-1.5 ml-2">
               {steps.map((_, i) => (
                 <button
                   key={i}
                   onClick={() => setActiveStepIndex(i)}
                   className={`h-1.5 rounded-full transition-all duration-300 ${i === activeStepIndex ? 'w-12 bg-blue-600' : 'w-3 bg-zinc-200 hover:bg-zinc-300'}`}
                 />
               ))}
            </div>
          )}
        </div>
        
        <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest italic px-4">
          Phong cách sư phạm chuẩn mực
        </div>
      </div>

      <div className="flex-1 flex gap-6 overflow-hidden">
        {steps.length > 0 ? (
          <>
            <div className="w-64 overflow-y-auto pr-2 flex flex-col gap-2 scrollbar-thin shrink-0">
              {steps.map((step, i) => {
                const isRemark = step.toLowerCase().includes('lời bình');
                const firstLine = step.trim().split('\n')[0].replace(/^\d+\.\s*/, '').replace(/^Bước\s\d+:?\s*/, '');
                return (
                  <button
                    key={i}
                    onClick={() => setActiveStepIndex(i)}
                    className={`text-left p-4 rounded-2xl border transition-all flex items-center gap-4 ${
                      i === activeStepIndex 
                      ? (isRemark ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-blue-50 border-blue-200 text-blue-900 shadow-sm')
                      : 'bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50 shadow-sm'
                    }`}
                  >
                    <div className={`w-8 h-8 shrink-0 flex items-center justify-center rounded-xl text-[11px] font-black border ${
                      i === activeStepIndex 
                      ? (isRemark ? 'bg-amber-600 border-amber-500 text-white' : 'bg-blue-600 border-blue-500 text-white')
                      : 'bg-zinc-100 border-zinc-200 text-zinc-500'
                    }`}>
                      {isRemark ? '★' : i + 1}
                    </div>
                    <span className="truncate text-[11px] font-bold uppercase tracking-tight">
                      {isRemark ? 'LỜI BÌNH' : (firstLine || `Mục ${i+1}`)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex-1 bg-zinc-50/50 rounded-3xl border border-zinc-200 p-8 overflow-y-auto relative animate-in fade-in slide-in-from-bottom-4 duration-500 scrollbar-thin shadow-inner">
               <div className="max-w-4xl mx-auto" style={{ fontFamily: 'Times New Roman, serif' }}>
                 <div className="flex items-center gap-4 text-zinc-800 mb-8 border-b border-zinc-200 pb-4">
                   <div className="w-12 h-12 rounded-3xl bg-blue-600/10 flex items-center justify-center border border-blue-200 shadow-sm">
                    <IconLightbulb />
                   </div>
                   <div>
                    <h4 className="text-xl font-bold tracking-tight text-zinc-900">Bài giải chi tiết:</h4>
                    <p className="text-[10px] text-zinc-500 mt-1 uppercase tracking-widest font-black italic">TƯ DUY HÌNH HỌC THÔNG MINH</p>
                   </div>
                 </div>
                 
                 <div className="space-y-6">
                    {steps[activeStepIndex].split('\n').map((line, idx) => {
                      if (!line.trim()) return null;
                      const isRemarkLine = line.toLowerCase().includes('lời bình:');
                      return (
                        <div key={idx} className={`flex gap-4 group/line ${isRemarkLine ? 'bg-amber-100/30 p-5 rounded-2xl border border-amber-200 shadow-sm mt-4' : ''}`}>
                          <div className={`mt-1.5 ${isRemarkLine ? 'text-amber-600' : 'text-blue-600/40'} group-hover/line:text-blue-600 transition-colors shrink-0`}>
                            {isRemarkLine ? <IconCheck /> : <IconChevronRight />}
                          </div>
                          <p className={`text-[18px] leading-[1.8] selection:bg-blue-100 ${isRemarkLine ? 'text-amber-900 font-bold italic' : 'text-zinc-800'}`}>
                            {renderRichText(line)}
                          </p>
                        </div>
                      );
                    })}
                 </div>
               </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-zinc-300 bg-zinc-50 rounded-[3rem] border-2 border-dashed border-zinc-200">
             <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center mb-6 text-3xl shadow-sm border border-zinc-100">
              <IconLightbulb />
             </div>
             <p className="text-[12px] font-black uppercase tracking-[0.4em] opacity-40">Hãy nhập đề bài để hệ thống VVIP giải giúp bạn</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BottomExplain;
