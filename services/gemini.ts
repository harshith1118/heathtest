import { GoogleGenAI, Type } from "@google/genai";
import { TestCase, GenerationConfig } from "../types";

const processEnvApiKey = process.env.API_KEY;

// Using gemini-2.5-flash as it is highly reliable for JSON generation and faster for interactive demos,
// while still being capable of complex reasoning for this use case.
const MODEL_NAME = "gemini-2.5-flash";

export const generateTestCases = async (
  requirementText: string,
  config: GenerationConfig,
  requirementId: string
): Promise<TestCase[]> => {
  if (!processEnvApiKey) {
    console.error("API Key is missing");
    throw new Error("API Key is missing from environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey: processEnvApiKey });

  const prompt = `
    You are an expert QA Engineer and Regulatory Compliance Specialist for Healthcare Software.
    Your task is to generate compliant, traceable test cases based on the provided software requirement.
    
    Requirement: "${requirementText}"
    
    Compliance Standards to adhere to: ${config.standards.join(", ")}.
    Target ALM System: ${config.almTarget}.
    Include Negative Scenarios: ${config.generateNegativeScenarios}.
    
    Ensure the test cases cover:
    1. Functional verification.
    2. Regulatory constraints (e.g., data integrity, audit trails if applicable).
    3. Error handling (negative testing).
    
    For each test case, provide:
    - A clear title.
    - A brief description.
    - Preconditions.
    - Detailed steps (Action + Expected Result per step logic).
    - Compliance tags relevant to the requirement (e.g., HIPAA, 21 CFR Part 11).
    - Priority (High/Medium/Low).
    - Estimated duration in minutes.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            testCases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  preconditions: { 
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  steps: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        stepNumber: { type: Type.INTEGER },
                        action: { type: Type.STRING },
                        expectedResult: { type: Type.STRING }
                      },
                      required: ["stepNumber", "action", "expectedResult"]
                    }
                  },
                  complianceTags: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  priority: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
                  estimatedDurationMinutes: { type: Type.INTEGER }
                },
                required: ["title", "description", "steps", "priority", "estimatedDurationMinutes"]
              }
            }
          }
        }
      }
    });

    let rawJson = response.text;
    if (!rawJson) return [];

    // Sanitize markdown if present (sometimes models include it despite MIME type)
    rawJson = rawJson.replace(/```json/g, "").replace(/```/g, "").trim();

    const parsedData = JSON.parse(rawJson);
    
    // Handle both wrapped object (recommended) and direct array fallback
    const casesArray = parsedData.testCases || (Array.isArray(parsedData) ? parsedData : []);

    // Map to our internal TestCase type, adding IDs and default status
    return casesArray.map((item: any, index: number) => ({
      ...item,
      id: `TC-${requirementId}-${Date.now()}-${index}`,
      requirementId: requirementId,
      status: 'Draft'
    }));

  } catch (error) {
    console.error("Gemini generation error:", error);
    throw error;
  }
};