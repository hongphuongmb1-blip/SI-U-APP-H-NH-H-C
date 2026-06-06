
import { create } from 'zustand';
import { AppState, RightPanelTab, GeometricScene, Fact, DrawingTool, Point, Segment, Circle, RightAngle } from '../types';
import { getDemoScene } from '../core/demo/demoScene';

interface AppActions {
  setViewport: (vp: Partial<AppState['viewport']>) => void;
  setProcessing: (val: boolean) => void;
  setFacts: (facts: Fact[]) => void;
  setScene: (scene: GeometricScene) => void;
  addPoint: (point: Point) => void;
  addSegment: (segment: Segment) => void;
  addCircle: (circle: Circle) => void;
  addRightAngle: (ra: RightAngle) => void;
  removeEntity: (id: string, type: 'point' | 'segment' | 'circle' | 'rightAngle') => void;
  updateFact: (id: string, content: string) => void;
  removeFact: (id: string) => void;
  setExplanation: (text: string) => void;
  setReasoning: (text: string) => void;
  setSelectedTab: (tab: RightPanelTab) => void;
  setActiveTool: (tool: DrawingTool) => void;
  setTempPointId: (id: string | null) => void;
  setTempVertexId: (id: string | null) => void;
  setHighlightedEntityIds: (ids: string[]) => void;
  setActiveStepIndex: (index: number) => void;
  updateGlobalStyle: (style: Partial<AppState['globalStyle']>) => void;
  resetView: () => void;
  clearScene: () => void;
  undo: () => void;
}

export const useAppStore = create<AppState & AppActions>((set) => ({
  scene: getDemoScene(),
  history: [],
  viewport: { x: 0, y: 0, zoom: 1.5 }, // Zoom lớn hơn nữa (1.5) để hình cực to
  facts: [],
  explanation: "",
  reasoning: "",
  isProcessing: false,
  selectedTab: RightPanelTab.LINE,
  activeTool: DrawingTool.SELECT,
  tempPointId: null,
  tempVertexId: null,
  highlightedEntityIds: [],
  activeStepIndex: 0,
  globalStyle: {
    thickness: 1.2, // Nét vẽ thanh thoát chuyên nghiệp
    isDashed: false,
    fillArea: false,
    color: '#18181b',
    fontFamily: 'Times New Roman, serif',
    showGrid: true,
    snapToGrid: false,
  },

  setViewport: (vp) => set((state) => ({ viewport: { ...state.viewport, ...vp } })),
  setProcessing: (val) => set({ isProcessing: val }),
  setFacts: (facts) => set({ facts }),
  setScene: (scene) => set((state) => ({ 
    history: [...state.history, state.scene].slice(-50),
    scene 
  })),
  
  addPoint: (point) => set((state) => ({
    history: [...state.history, state.scene].slice(-50),
    scene: { ...state.scene, points: [...state.scene.points, point] }
  })),
  
  addSegment: (segment) => set((state) => ({
    history: [...state.history, state.scene].slice(-50),
    scene: { ...state.scene, segments: [...state.scene.segments, segment] }
  })),
  
  addCircle: (circle) => set((state) => ({
    history: [...state.history, state.scene].slice(-50),
    scene: { ...state.scene, circles: [...state.scene.circles, circle] }
  })),

  addRightAngle: (ra) => set((state) => ({
    history: [...state.history, state.scene].slice(-50),
    scene: { 
      ...state.scene, 
      rightAngles: [...(state.scene.rightAngles || []), ra] 
    }
  })),

  removeEntity: (id, type) => set((state) => {
    const newScene = { ...state.scene };
    const history = [...state.history, state.scene].slice(-50);
    
    if (type === 'point') {
      newScene.points = newScene.points.filter(p => p.id !== id);
      newScene.segments = newScene.segments.filter(s => s.p1 !== id && s.p2 !== id);
      newScene.circles = newScene.circles.filter(c => c.center !== id);
      if (newScene.rightAngles) {
        newScene.rightAngles = newScene.rightAngles.filter(ra => ra.p1 !== id && ra.p2 !== id && ra.vertex !== id);
      }
    } else if (type === 'segment') {
      newScene.segments = newScene.segments.filter(s => s.id !== id);
    } else if (type === 'circle') {
      newScene.circles = newScene.circles.filter(c => c.id !== id);
    } else if (type === 'rightAngle') {
      newScene.rightAngles = (newScene.rightAngles || []).filter(ra => ra.id !== id);
    }
    return { scene: newScene, history };
  }),

  updateFact: (id, content) => set((state) => ({
    facts: state.facts.map(f => f.id === id ? { ...f, content } : f)
  })),
  removeFact: (id) => set((state) => ({
    facts: state.facts.filter(f => f.id !== id)
  })),
  setExplanation: (text) => set({ explanation: text, activeStepIndex: 0 }),
  setReasoning: (text) => set({ reasoning: text }),
  setSelectedTab: (tab) => set({ selectedTab: tab }),
  setActiveTool: (tool) => set({ activeTool: tool, tempPointId: null, tempVertexId: null }),
  setTempPointId: (id) => set({ tempPointId: id }),
  setTempVertexId: (id) => set({ tempVertexId: id }),
  setHighlightedEntityIds: (ids) => set({ highlightedEntityIds: ids }),
  setActiveStepIndex: (index) => set({ activeStepIndex: index }),
  updateGlobalStyle: (style) => set((state) => ({
    globalStyle: { ...state.globalStyle, ...style }
  })),
  resetView: () => set({ viewport: { x: 0, y: 0, zoom: 1.5 } }),
  clearScene: () => set((state) => ({ 
    history: [...state.history, state.scene].slice(-50),
    scene: { points: [], segments: [], circles: [], rightAngles: [] }, 
    facts: [], 
    explanation: "", 
    reasoning: "",
    activeStepIndex: 0 
  })),
  undo: () => set((state) => {
    if (state.history.length === 0) return state;
    const previousScene = state.history[state.history.length - 1];
    const newHistory = state.history.slice(0, -1);
    return {
      scene: previousScene,
      history: newHistory
    };
  }),
}));
