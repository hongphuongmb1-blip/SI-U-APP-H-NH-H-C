
import { Fact } from '../../types';

export const solveProblemStub = async (text: string): Promise<{ facts: Fact[], explanation: string }> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500));

  return {
    facts: [
      { id: 'f1', content: 'Tam giác ABC nội tiếp đường tròn (O)' },
      { id: 'f2', content: 'H là trực tâm của tam giác ABC' },
      { id: 'f3', content: 'Đường thẳng AH cắt BC tại D' },
      { id: 'f4', content: 'E, F là hình chiếu của H trên AB, AC' },
      { id: 'f5', content: 'Chứng minh tứ giác AEHF nội tiếp' }
    ],
    explanation: `Dựa vào đề bài, ta xác định các bước giải như sau:\n\n1. Xét tứ giác AEHF, ta có góc AEH = 90 độ (do E là hình chiếu) và góc AFH = 90 độ (do F là hình chiếu). Tổng hai góc đối AEH + AFH = 180 độ, suy ra tứ giác AEHF nội tiếp đường tròn đường kính AH.\n\n2. Đường tròn ngoại tiếp tam giác ABC có tâm O. H là trực tâm, nên AH là đường cao. Đoạn OH là đường thẳng Euler của tam giác...\n\n3. Tiếp tục chứng minh các tính chất liên quan đến đường tròn tâm O và tâm đường tròn Euler.`
  };
};
