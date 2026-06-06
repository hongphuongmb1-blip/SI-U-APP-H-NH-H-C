
export interface Point {
  id: string;
  name: string;
  x: number;
  y: number;
  color?: string;
  visible?: boolean;
}

export interface Segment {
  id: string;
  p1: string; // Point ID
  p2: string; // Point ID
  color?: string;
  thickness?: number;
  dashed?: boolean;
}

export interface Circle {
  id: string;
  center: string; // Point ID
  radius: number;
  color?: string;
  thickness?: number;
}

export interface RightAngle {
  id: string;
  p1: string; // Point ID 1
  vertex: string; // Point ID Vertex
  p2: string; // Point ID 2
  size?: number; // Kích thước ký hiệu vuông
  dashed?: boolean; // Vẽ nét đứt nếu là góc suy luận/phụ trợ
}

export interface GeometricScene {
  points: Point[];
  segments: Segment[];
  circles: Circle[];
  rightAngles?: RightAngle[];
}

export interface ViewportState {
  x: number;
  y: number;
  zoom: number;
}

export interface Fact {
  id: string;
  content: string;
}

export enum RightPanelTab {
  POINT = 'POINT',
  LINE = 'LINE',
  CIRCLE = 'CIRCLE'
}

export enum DrawingTool {
  SELECT = 'SELECT',
  POINT = 'POINT',
  SEGMENT = 'SEGMENT',
  CIRCLE = 'CIRCLE',
  ERASER = 'ERASER'
}

export interface AppState {
  scene: GeometricScene;
  history: GeometricScene[];
  viewport: ViewportState;
  facts: Fact[];
  explanation: string;
  reasoning: string; 
  isProcessing: boolean;
  selectedTab: RightPanelTab;
  activeTool: DrawingTool;
  tempPointId: string | null;
  tempVertexId: string | null;
  highlightedEntityIds: string[];
  activeStepIndex: number;
  globalStyle: {
    thickness: number;
    isDashed: boolean;
    fillArea: boolean;
    color: string;
    fontFamily: string;
    showGrid: boolean;
    snapToGrid: boolean;
  };
}

export interface SolveResult {
  facts: Fact[];
  explanation: string;
  reasoning: string; 
  scene: GeometricScene;
}
