import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

export const parseTaskNLP = async (input: string) => {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }
  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = `
    Parse the following task input into a structured JSON object.
    Input: "${input}"
    
    Extract:
    - title: The main task description.
    - project: The project name if mentioned (e.g., "Alpha Project").
    - dueDate: The date if mentioned (ISO format).
    - priority: "high", "medium", or "low".
    - assignees: Array of names mentioned (e.g., "@sarah").
    
    Return ONLY the JSON object.
  `;
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });
  
  const text = response.text;
  try {
    return JSON.parse(text.replace(/```json|```/g, ""));
  } catch (e) {
    console.error("Failed to parse Gemini response:", text);
    return { title: input };
  }
};
