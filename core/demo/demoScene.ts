
import { GeometricScene } from '../../types';

export const getDemoScene = (): GeometricScene => {
  return {
    points: [
      { id: 'A', name: 'A', x: 0, y: -150 },
      { id: 'B', name: 'B', x: -200, y: 100 },
      { id: 'C', name: 'C', x: 200, y: 100 },
      { id: 'O', name: 'O', x: 0, y: 0 },
      { id: 'H', name: 'H', x: 0, y: 100 },
      { id: 'E', name: 'E', x: -80, y: 0 },
      { id: 'F', name: 'F', x: 80, y: 0 },
    ],
    segments: [
      { id: 'AB', p1: 'A', p2: 'B', thickness: 2 },
      { id: 'BC', p1: 'B', p2: 'C', thickness: 2 },
      { id: 'CA', p1: 'C', p2: 'A', thickness: 2 },
      { id: 'AH', p1: 'A', p2: 'H', thickness: 1, dashed: true },
      { id: 'OE', p1: 'O', p2: 'E', thickness: 1 },
      { id: 'OF', p1: 'O', p2: 'F', thickness: 1 },
    ],
    circles: [
      { id: 'C1', center: 'O', radius: 120, color: '#a855f7', thickness: 2 },
      { id: 'C2', center: 'H', radius: 60, color: '#ec4899', thickness: 1.5 },
    ],
    rightAngles: [
      { id: 'RA1', p1: 'A', vertex: 'H', p2: 'B', size: 12 },
      { id: 'RA2', p1: 'A', vertex: 'H', p2: 'C', size: 12 },
    ]
  };
};
