import { GoogleGenAI, Type, GenerateContentResponse, Modality, ThinkingLevel } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface SolutionStep {
  step: string;
  explanation: string;
  formula?: string;
}

export interface ProblemAnalysis {
  subject: string;
  topic: string;
  difficulty: "سهل" | "متوسط" | "صعب";
  solution: SolutionStep[];
  finalAnswer: string;
  keyConcepts: string[];
  summary?: string;
}

export interface MinisterialQuestion {
  year: string;
  question: string;
  answer: string;
  explanation: string;
}

export const analyzeProblemImage = async (base64Image: string, grade: string): Promise<ProblemAnalysis> => {
  // Using gemini-3-flash-preview for ultra-fast and highly accurate vision processing
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image.split(",")[1],
            },
          },
          {
            text: `أنت "السچاچ"، المساعد الذكي الخبير والأكثر دقة للطالب العراقي. 
            مهمتك: تحليل الصورة المرفقة وحل السؤال العلمي/الرياضي بدقة 100% للمرحلة: ${grade}.

            إرشادات المعالجة الفائقة لضمان الدقة:
            1. التدقيق البصري: استخرج الرموز الرياضية (أسس، جذور، تكامل، مصفوفات، لوغاريتمات، دوال مثلثية) بدقة متناهية. انتبه جداً للفرق بين الأرقام المتشابهة (مثل 0 و 5 أو 1 و 7) حسب سياق المعادلة.
            2. تحليل المعطيات: قم بجرد كافة المعطيات الموجودة في السؤال قبل البدء بالحل.
            3. المنهج العراقي: التزم بطرق الحل المعتمدة في المدارس العراقية الرسمية والكتب المنهجية.
            4. الشرح: اشرح الخطوات بلهجة عراقية بيضاء مفهومة جداً، مع توضيح القوانين المستخدمة في كل خطوة.
            5. الملخص: قدم ملخصاً مركزاً للقوانين والمفاهيم الأساسية التي يحتاجها الطالب لفهم هذا الموضوع.
            6. التحقق الذاتي: قبل إصدار النتيجة، قم بمراجعة الحل ذهنياً للتأكد من عدم وجود أخطاء حسابية.
            
            أخرج النتيجة بتنسيق JSON حصراً.`,
          },
        ],
      },
    ],
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          subject: { type: Type.STRING },
          topic: { type: Type.STRING },
          difficulty: { type: Type.STRING, enum: ["سهل", "متوسط", "صعب"] },
          solution: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                step: { type: Type.STRING },
                explanation: { type: Type.STRING },
                formula: { type: Type.STRING },
              },
              required: ["step", "explanation"],
            },
          },
          finalAnswer: { type: Type.STRING },
          keyConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
          summary: { type: Type.STRING },
        },
        required: ["subject", "topic", "difficulty", "solution", "finalAnswer", "keyConcepts", "summary"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
};

export const generatePracticeQuestions = async (topic: string, difficulty: string): Promise<string[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `ولد 3 أسئلة مشابهة لموضوع "${topic}" بمستوى "${difficulty}" وفق المنهج العراقي للتدريب.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });
  return JSON.parse(response.text || "[]");
};


export const getMinisterialQuestions = async (subject: string, grade: string, topic?: string): Promise<MinisterialQuestion[]> => {
  const topicPrompt = topic ? `موضوع: ${topic}` : "مواضيع متنوعة وشاملة للمنهج";
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `أنت خبير في الامتحانات الوزارية العراقية. 
    أعطني 5 أسئلة وزارية حقيقية (أو محاكية بدقة عالية للنمط الوزاري) لمادة ${subject}، المرحلة: ${grade}، ${topicPrompt}.
    
    المطلوب لكل سؤال:
    1. السنة (مثلاً: 2023 دور أول).
    2. نص السؤال بدقة.
    3. الجواب النموذجي الكامل (مع القوانين إذا وجدت).
    4. توضيح مبسط بلهجة عراقية يشرح فكرة السؤال وكيفية تجنب الأخطاء الشائعة فيه.
    
    أجب بتنسيق JSON حصراً وفق المخطط التالي:
    [{ "year": "string", "question": "string", "answer": "string", "explanation": "string" }]`,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            year: { type: Type.STRING },
            question: { type: Type.STRING },
            answer: { type: Type.STRING },
            explanation: { type: Type.STRING },
          },
          required: ["year", "question", "answer", "explanation"]
        }
      }
    }
  });
  return JSON.parse(response.text || "[]");
};


export interface StudyTask {
  id: number;
  text: string;
  subject: string;
  completed: boolean;
}

export const generateSmartSchedule = async (grade: string): Promise<StudyTask[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `ولد جدول دراسة يومي ذكي مكون من 3 مهام لطالب في المرحلة ${grade} وفق المنهج العراقي.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.INTEGER },
            text: { type: Type.STRING },
            subject: { type: Type.STRING },
            completed: { type: Type.BOOLEAN }
          },
          required: ["id", "text", "subject", "completed"]
        }
      }
    }
  });
  return JSON.parse(response.text || "[]");
};


export const generateSpeech = async (text: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `اشرح هذا الحل بصوت ودود كأنك مدرس عراقي: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("No audio data received");
    return base64Audio;
  } catch (error) {
    console.error("TTS API Error:", error);
    throw error;
  }
};
