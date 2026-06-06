
import React from 'react';
import { useAppStore } from '../state/store';
import { IconFileWord, IconFilePdf, IconFileImage } from './Icons';

const Header: React.FC = () => {
  const { explanation, facts } = useAppStore();

  const exportAsPng = () => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.download = `hinh-hoc-vvip-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png', 1.0);
      link.click();
    }
  };

  const exportAsPdf = () => {
    window.print();
  };

  const exportAsWord = () => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;

    const canvasImage = canvas.toDataURL('image/png');
    const fileName = `BaiGiai_HinhHoc_VVIP_${Date.now()}.doc`;
    
    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>Bài Giải Hình Học Thông Minh VVIP</title>
      <style>
        body { font-family: 'Times New Roman', serif; line-height: 1.6; }
        .header { text-align: center; color: #2563eb; }
        .facts { background: #f4f4f5; padding: 10px; border-left: 4px solid #3b82f6; }
        .image-container { text-align: center; margin: 20px 0; }
        .explanation { white-space: pre-wrap; margin-top: 20px; }
      </style>
      </head>
      <body>
        <h1 class="header">SIÊU APP VẼ HÌNH HỌC THÔNG MINH - VVIP</h1>
        <hr/>
        <h3>Dữ kiện bài toán:</h3>
        <ul class="facts">
          ${facts.map(f => `<li>${f.content}</li>`).join('')}
        </ul>
        <div class="image-container">
          <img src="${canvasImage}" width="500" />
          <p><i>Hình vẽ mô phỏng bởi AI Geometry Engine</i></p>
        </div>
        <h3>Lời giải chi tiết:</h3>
        <div class="explanation">
          ${explanation.replace(/\n/g, '<br/>')}
        </div>
        <hr/>
        <p style="text-align: right; font-size: 10px;">Được tạo bởi SIÊU APP VẼ HÌNH HỌC THÔNG MINH - VVIP</p>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', htmlContent], {
      type: 'application/msword'
    });

    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
  };

  return (
    <header className="h-16 bg-zinc-950 border-b border-zinc-800 flex items-center px-6 justify-between shrink-0 shadow-lg z-20 print:hidden">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center font-black text-white shadow-[0_0_20px_rgba(37,99,235,0.4)]">
          V
        </div>
        <div>
          <h1 className="text-sm font-black text-white tracking-tighter uppercase">SIÊU APP VẼ HÌNH HỌC THÔNG MINH - VVIP</h1>
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest leading-none mt-0.5 opacity-60">AI GEOMETRY ENGINE</p>
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-800 mr-4">
          <button 
            onClick={exportAsWord}
            className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-[11px] font-black text-zinc-400 hover:text-blue-400 hover:bg-blue-500/10 transition-all uppercase tracking-tight group"
          >
            <span className="text-blue-500 group-hover:scale-110 transition-transform"><IconFileWord /></span>
            Tải Word
          </button>
          
          <div className="w-[1px] bg-zinc-800 mx-1" />
          
          <button 
            onClick={exportAsPdf}
            className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-[11px] font-black text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-all uppercase tracking-tight group"
          >
            <span className="text-red-500 group-hover:scale-110 transition-transform"><IconFilePdf /></span>
            Tải PDF
          </button>
          
          <div className="w-[1px] bg-zinc-800 mx-1" />
          
          <button 
            onClick={exportAsPng}
            className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-[11px] font-black text-zinc-400 hover:text-purple-400 hover:bg-purple-500/10 transition-all uppercase tracking-tight group"
          >
            <span className="text-purple-500 group-hover:scale-110 transition-transform"><IconFileImage /></span>
            Tải PNG
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
