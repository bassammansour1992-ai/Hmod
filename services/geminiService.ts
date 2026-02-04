
import { GoogleGenAI, Type } from "@google/genai";

export class GeminiService {
  private ai: GoogleGenAI | null = null;

  constructor() {
    const apiKey = process.env.API_KEY;
    if (apiKey && apiKey !== 'undefined') {
      this.ai = new GoogleGenAI({ apiKey });
    }
  }

  private async safeGenerate(params: any, retries = 2): Promise<any> {
    if (!this.ai) {
      throw new Error("API_KEY_MISSING");
    }
    try {
      return await this.ai.models.generateContent(params);
    } catch (error: any) {
      if (retries > 0) {
        await new Promise(res => setTimeout(res, 2000));
        return this.safeGenerate(params, retries - 1);
      }
      throw error;
    }
  }

  async legalAdvice(query: string, engine: string = 'gemini') {
    if (!this.ai) {
      return { 
        text: "تنبيه النظام: لم يتم ضبط مفتاح API الخاص بالذكاء الاصطناعي في إعدادات GitHub. يرجى مراجعة دليل التشغيل.", 
        sources: [] 
      };
    }

    let systemInstruction = `أنت "خبير الاستنباط القضائي السعودي". مهمتك هي البحث والتحليل في تسبيبات الأحكام والمبادئ المستقرة والأنظمة السعودية.`;
    
    try {
      const response = await this.safeGenerate({
        model: 'gemini-3-pro-preview',
        contents: query,
        config: {
          systemInstruction: systemInstruction,
          tools: [{ googleSearch: {} }],
          temperature: 0.1,
        }
      });

      return {
        text: response.text || "لم يتم العثور على تحليل دقيق.",
        sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
          title: chunk.web?.title || 'مصدر قانوني',
          uri: chunk.web?.uri || '#'
        })) || []
      };
    } catch (error) {
      return { text: "خطأ في الاتصال بالمحرك القضائي. يرجى المحاولة لاحقاً.", sources: [] };
    }
  }

  async summarizeCase(caseData: any) {
    if (!this.ai) return "مفتاح API غير مفعل.";
    try {
      const response = await this.safeGenerate({
        model: 'gemini-3-pro-preview',
        contents: `حلل هذه القضية: ${JSON.stringify(caseData)}`,
        config: {
          systemInstruction: "أنت مستشار خبير. قدم تحليلاً استراتيجياً.",
          tools: [{ googleSearch: {} }]
        }
      });
      return response.text;
    } catch (error) {
      return "تعذر التحليل حالياً.";
    }
  }

  async extractTextFromImage(base64Data: string, mimeType: string) {
    if (!this.ai) return "مفتاح API غير مفعل.";
    try {
      const response = await this.safeGenerate({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            { inlineData: { data: base64Data, mimeType } },
            { text: "استخرج النص بدقة." }
          ]
        }
      });
      return response.text;
    } catch (error) {
      return "فشل استخراج النص.";
    }
  }
}

export const geminiService = new GeminiService();
