import { GoogleGenAI, Type } from "@google/genai";
import { Question, MythRoundData, ShieldRoundData } from "../types";
import { FALLBACK_QUESTIONS, FALLBACK_MYTHS, FALLBACK_SHIELD } from "../constants";

// Initialize Gemini
const apiKey = process.env.API_KEY || '';
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

// Round 1, 3, 4: Standard Questions
export const generateQuestions = async (round: number, count: number = 2): Promise<Question[]> => {
  if (!ai) return Promise.resolve(FALLBACK_QUESTIONS.slice(0, count));

  let topic = "";
  if (round === 1) topic = "Why Healthcare Workers specifically need the flu shot (patient safety, personal health).";
  if (round === 3) topic = "Protecting Vulnerable Units (NICU, Oncology, Long-term care transfers, immunocompromised patients). Use scenario-based questions.";
  if (round === 4) topic = "Accessing the Vaccine at work (Occupational Health, peer vaccinators, mobile carts). Match the location to the action.";

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate ${count} distinct multiple-choice questions about: ${topic}.
      
      Context: The user is playing 'Poko's Flu Defense' at a Toronto hospital.
      Ensure the 'explanation' is educational and encourages vaccination.
      Round ${round} Theme.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              text: { type: Type.STRING, description: "The question text" },
              options: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "4 distinct options"
              },
              correctIndex: { type: Type.INTEGER, description: "Index of the correct option (0-3)" },
              explanation: { type: Type.STRING, description: "Short educational fact" },
              difficulty: { type: Type.STRING, enum: ["easy", "medium", "hard"] }
            },
            required: ["id", "text", "options", "correctIndex", "explanation", "difficulty"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) return FALLBACK_QUESTIONS;
    return JSON.parse(text) as Question[];

  } catch (error) {
    console.error("Gemini question generation failed:", error);
    return FALLBACK_QUESTIONS;
  }
};

// Round 2: Myths
export const generateMythData = async (): Promise<MythRoundData> => {
  if (!ai) return FALLBACK_MYTHS;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a set of 5 common flu vaccine myths and 1 absolute truth for a game where users 'flick away' the myths.
      Keep them short (under 6 words).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            myths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "5 common myths" },
            truth: { type: Type.STRING, description: "1 short truth about the vaccine" }
          }
        }
      }
    });
    
    const text = response.text;
    if (!text) return FALLBACK_MYTHS;
    return JSON.parse(text) as MythRoundData;
  } catch (e) {
    return FALLBACK_MYTHS;
  }
};

// Round 5: Shield Boost
export const generateShieldData = async (): Promise<ShieldRoundData> => {
  if (!ai) return FALLBACK_SHIELD;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate 6 short phrases: 4 benefits of the flu vaccine and 2 negatives/fake things.
      For 'benefits', use things like 'Protects Patients', 'Fewer Sick Days'.
      For 'negatives', use things like 'Sore Arm', 'Needles Hurt'.
      Keep phrases under 3 words.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            benefits: { type: Type.ARRAY, items: { type: Type.STRING } },
            negatives: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });
    
    const text = response.text;
    if (!text) return FALLBACK_SHIELD;
    return JSON.parse(text) as ShieldRoundData;
  } catch (e) {
    return FALLBACK_SHIELD;
  }
};