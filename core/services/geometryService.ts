
import { GoogleGenAI, Type } from "@google/genai";
import { SolveResult } from "../../types";

export interface MultimodalInput {
  text: string;
  image?: {
    data: string;
    mimeType: string;
  };
}

export const solveProblem = async (input: MultimodalInput): Promise<SolveResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const parts: any[] = [{ text: input.text }];
  
  if (input.image) {
    parts.push({
      inlineData: {
        data: input.image.data,
        mimeType: input.image.mimeType
      }
    });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-pro-preview',
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      systemInstruction: `BẠN LÀ CHUYÊN GIA HÌNH HỌC VVIP.
      Nhiệm vụ: Giải toán hình học với lời giải chi tiết, logic và tạo dữ liệu vẽ hình chuẩn xác, to rõ.

      QUY TẮC LỜI GIẢI (explanation):
      - Tiêu đề bắt đầu bằng: "Bài giải chi tiết:"
      - Chia thành các mục được đánh số: "1. CMR...", "2. CMR...", "3. ..."
      - Trình bày mạch lạc, từng bước suy luận logic.
      - CUỐI BÀI: Luôn có mục "Lời bình:" để nhận xét chuyên sâu về phương pháp tư duy, nhắc lại kiến thức cũ hoặc mẹo giải.
      - KÝ HIỆU: Chỉ sử dụng Unicode thuần. Không LaTeX.
        Sử dụng: ∠ (góc), ⊥ (vuông góc), ∥ (song song), Δ (tam giác), ° (độ), π (pi).
        Ví dụ: "Ta có ∠AMB = 90° (góc nội tiếp chắn nửa đường tròn) => AM ⊥ MB."

      QUY TẮC VẼ HÌNH & TỌA ĐỘ:
      - LUÔN THÊM ký hiệu góc vuông ("rightAngles") khi có quan hệ vuông góc (đường cao, tiếp tuyến, góc nội tiếp 90°...).
      - TỌA ĐỘ PHẢI LỚN: Sử dụng phạm vi tọa độ rộng (ví dụ trong khoảng [-350, 350]) để hình vẽ chiếm trọn không gian canvas.
      - Đảm bảo các tính chất hình học (song song, vuông góc) được thể hiện chính xác qua tọa độ.

      JSON SCHEMA: Trả về SolveResult đầy đủ.`,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          facts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                content: { type: Type.STRING }
              },
              required: ["id", "content"]
            }
          },
          explanation: { type: Type.STRING },
          reasoning: { type: Type.STRING },
          scene: {
            type: Type.OBJECT,
            properties: {
              points: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    name: { type: Type.STRING },
                    x: { type: Type.NUMBER },
                    y: { type: Type.NUMBER }
                  },
                  required: ["id", "name", "x", "y"]
                }
              },
              segments: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    p1: { type: Type.STRING },
                    p2: { type: Type.STRING },
                    dashed: { type: Type.BOOLEAN }
                  },
                  required: ["id", "p1", "p2"]
                }
              },
              circles: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    center: { type: Type.STRING },
                    radius: { type: Type.NUMBER }
                  },
                  required: ["id", "center", "radius"]
                }
              },
              rightAngles: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    p1: { type: Type.STRING },
                    vertex: { type: Type.STRING },
                    p2: { type: Type.STRING },
                    size: { type: Type.NUMBER }
                  },
                  required: ["id", "p1", "vertex", "p2"]
                }
              }
            },
            required: ["points", "segments", "circles"]
          }
        },
        required: ["facts", "explanation", "reasoning", "scene"]
      }
    }
  });

  try {
    const text = response.text;
    if (!text) throw new Error("AI không trả về kết quả.");
    const parsed = JSON.parse(text);
    return parsed as SolveResult;
  } catch (e) {
    console.error("Lỗi parse JSON:", e);
    throw new Error("Lỗi phân tích toán học. Hãy kiểm tra lại đề bài.");
  }
};
