
import React from 'react';
import Header from './components/Header';
import LeftPanel from './components/LeftPanel';
import CenterCanvas from './components/CenterCanvas';
import RightPanel from './components/RightPanel';
import BottomExplain from './components/BottomExplain';

const App: React.FC = () => {
  return (
    <div className="flex flex-col h-screen w-full bg-zinc-950 font-sans selection:bg-blue-500/30">
      <Header />
      
      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel: Analysis */}
        <LeftPanel />
        
        {/* Center Section: Canvas & Bottom Explain */}
        <div className="flex flex-col flex-1 relative bg-zinc-100">
          <CenterCanvas />
          <BottomExplain />
        </div>
        
        {/* Right Panel: Controls */}
        <RightPanel />
      </div>
      
      {/* Toast Notification Area Placeholder */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 pointer-events-none z-50" />
    </div>
  );
};

export default App;
