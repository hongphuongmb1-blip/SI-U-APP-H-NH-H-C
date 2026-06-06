
// Added React to import to fix namespace errors
import React, { useState } from 'react';
import { useAppStore } from '../state/store';
import { IconUpload, IconCpu, IconTrash } from './Icons';
import { solveProblem, MultimodalInput } from '../core/services/geometryService';

const LeftPanel: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [previewImg, setPreviewImg] = useState<string | null>(null);
  const { facts, setFacts, setExplanation, setReasoning, setScene, isProcessing, setProcessing, removeFact, updateFact, resetView } = useAppStore();

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewImg(url);
    }
  };

  const blobUrlToBase64 = async (url: string): Promise<{data: string, mimeType: string}> => {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve({ data: base64, mimeType: blob.type });
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handleSolve = async () => {
    if (!inputText && !previewImg) {
      alert("Vui lòng nhập đề bài hoặc tải ảnh.");
      return;
    }
    
    setProcessing(true);
    try {
      const input: MultimodalInput = {
        text: inputText || "Hãy phân tích hình vẽ hình học trong ảnh này và vẽ lại chính xác các điểm, đường thẳng, đường tròn."
      };

      if (previewImg) {
        const imageData = await blobUrlToBase64(previewImg);
        input.image = imageData;
      }

      const result = await solveProblem(input);
      
      setFacts(result.facts);
      setExplanation(result.explanation);
      setReasoning(result.reasoning);
      setScene(result.scene);
      resetView(); 
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Có lỗi xảy ra khi xử lý đề bài.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-full p-4 bg-zinc-900 text-zinc-100 border-r border-zinc-800 w-80 shrink-0">
      <h2 className="text-sm font-bold mb-4 uppercase tracking-wider text-zinc-500">Phân tích đề bài</h2>
      
      <div className="space-y-4 flex-1 overflow-y-auto pr-1">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-zinc-400">Nội dung bài toán</label>
          <textarea 
            className="w-full h-32 bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none"
            placeholder="Ví dụ: Cho tam giác ABC vuông tại A, đường cao AH. Vẽ đường tròn đường kính BH..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
        </div>

        <div className="flex gap-2">
          <label className="flex-1 flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg py-2 px-3 text-sm cursor-pointer transition-colors">
            <IconUpload />
            <span>Tải ảnh</span>
            <input type="file" className="hidden" onChange={handleUpload} accept="image/*" />
          </label>
          <button 
            onClick={handleSolve}
            disabled={isProcessing}
            className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg py-2 px-3 text-sm font-semibold transition-colors shadow-[0_0_15px_rgba(37,99,235,0.3)]"
          >
            <IconCpu />
            <span>{isProcessing ? 'Đang vẽ...' : 'Xử lý & Vẽ'}</span>
          </button>
        </div>

        {previewImg && (
          <div className="relative group rounded-lg overflow-hidden border border-zinc-700 bg-zinc-800 p-1">
            <img src={previewImg} alt="Preview" className="w-full h-auto rounded" />
            <button 
              onClick={() => setPreviewImg(null)}
              className="absolute top-2 right-2 bg-red-500/80 hover:bg-red-500 p-1 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <IconTrash />
            </button>
          </div>
        )}

        <div className="space-y-2 pt-4 border-t border-zinc-800">
          <label className="text-xs font-semibold text-zinc-400 uppercase tracking-tighter">Dữ kiện trích xuất ({facts.length})</label>
          {facts.length === 0 ? (
            <p className="text-xs text-zinc-500 italic">Kết quả phân tích sẽ hiển thị tại đây.</p>
          ) : (
            <div className="space-y-2">
              {facts.map((fact) => (
                <div key={fact.id} className="group flex items-start gap-2 bg-zinc-800/30 hover:bg-zinc-800/60 p-2 rounded border border-zinc-800 transition-colors">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                  <input 
                    type="text" 
                    value={fact.content} 
                    onChange={(e) => updateFact(fact.id, e.target.value)}
                    className="flex-1 bg-transparent text-xs focus:outline-none focus:text-blue-400"
                  />
                  <button 
                    onClick={() => removeFact(fact.id)}
                    className="text-zinc-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <IconTrash />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-4 p-2 bg-zinc-800/50 rounded text-[10px] text-zinc-500 leading-tight">
        Hệ thống sử dụng Gemini 3.1 Pro VVIP để tính toán hình học chính xác. Tọa độ được chuẩn hóa để đảm bảo tỉ lệ vàng.
      </div>
    </div>
  );
};

export default LeftPanel;
