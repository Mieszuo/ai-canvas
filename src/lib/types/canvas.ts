export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CanvasStrokePoint {
  x: number;
  y: number;
  pressure?: number;
}

export interface CanvasStroke {
  id: string;
  points: CanvasStrokePoint[];
  color?: string;
  size?: number;
  timestamp: number;
}

export interface CanvasStateSnapshot {
  projectId: string;
  shapes: Record<string, unknown>;
  schemaVersion: number;
  updatedAt: string;
}

export interface CanvasMarker {
  id: string;
  x: number;
  y: number;
  bbox?: BoundingBox;
  formula?: string;
  type: 'hint' | 'warning' | 'error' | 'success';
  label?: string;
  errorTitle?: string;
  tooltipText: string;
  stepId?: string;
  createdAt: number;
}
