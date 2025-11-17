
import { GoogleGenAI, Type } from '@google/genai';
import { TranslationResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const translationSchema = {
  type: Type.OBJECT,
  properties: {
    translatedWord: {
      type: Type.STRING,
      description: 'The translated word. This should be a single word or a very short, common phrase.',
    },
    exampleSentence: {
      type: Type.STRING,
      description: 'A simple example sentence in the target language that clearly uses the translated word.',
    },
  },
  required: ['translatedWord', 'exampleSentence'],
};

export const getTranslationAndSentence = async (
  word: string,
  sourceLang: string,
  targetLang: string
): Promise<TranslationResult> => {

  const prompt = `Translate the word "${word}" from ${sourceLang} to ${targetLang}. Then, provide one simple, clear example sentence in ${targetLang} that uses the translated word. The sentence should be easy for a language learner to understand.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: translationSchema,
        temperature: 0.5,
      },
    });

    const jsonText = response.text.trim();
    if (!jsonText) {
        throw new Error('Received an empty response from the API.');
    }
    
    const parsedResult = JSON.parse(jsonText);

    if (
      !parsedResult.translatedWord ||
      !parsedResult.exampleSentence ||
      typeof parsedResult.translatedWord !== 'string' ||
      typeof parsedResult.exampleSentence !== 'string'
    ) {
      throw new Error('Invalid or incomplete data format from API.');
    }

    return parsedResult as TranslationResult;

  } catch (error) {
    console.error("Error fetching translation from Gemini API:", error);
    if (error instanceof Error) {
        throw new Error(`API call failed: ${error.message}`);
    }
    throw new Error('An unknown error occurred while fetching the translation.');
  }
};
