import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import type { Transaction, Category } from '../types';

// FIX: Initialize the Google Gemini API client with the API key from environment variables as per guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper function to strip Firebase-specific properties and circular references
const sanitizeTransactionsForAI = (transactions: Transaction[]) => {
  return transactions.map(({ id, description, amount, category, date }) => 
    ({ id, description, amount, category, date })
  );
};

// Robust JSON parser to handle Gemini's markdown responses
const parseGeminiJsonResponse = <T>(jsonString: string): T | null => {
    try {
        let cleanJsonString = jsonString.trim();
        if (cleanJsonString.startsWith('```json')) {
            cleanJsonString = cleanJsonString.substring(7, cleanJsonString.length - 3).trim();
        } else if (cleanJsonString.startsWith('```')) {
            cleanJsonString = cleanJsonString.substring(3, cleanJsonString.length - 3).trim();
        }
        return JSON.parse(cleanJsonString) as T;
    } catch (e) {
        console.error("Failed to parse JSON response from AI:", e);
        // It's possible the model returned a plain text error message
        console.error("Original AI response:", jsonString); 
        return null;
    }
};


export const geminiService = {
  scanReceipt: async (base64Image: string, mimeType: string): Promise<{ merchant: string; amount: number; date: string } | null> => {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
          parts: [
            { inlineData: { mimeType, data: base64Image } },
            { text: "Extract the merchant name (or a likely store name), the final total amount, and the transaction date from this receipt. The date should be in YYYY-MM-DD format." }
          ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              merchant: { type: Type.STRING },
              amount: { type: Type.NUMBER },
              date: { type: Type.STRING, description: "Date in YYYY-MM-DD format" }
            }
          }
        }
      });
      // FIX: Use robust JSON parser for the response text.
      return parseGeminiJsonResponse<{ merchant: string; amount: number; date: string }>(response.text);
    } catch (error) {
      console.error("Error scanning receipt:", error);
      return null;
    }
  },

  categorizeExpense: async (description: string, categories: string[]): Promise<string | null> => {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Given the expense description "${description}", choose the most appropriate category from this list: ${categories.join(', ')}. Respond with only the single, most relevant category name from the list provided.`,
      });
      // FIX: Use response.text to get the generated text.
      const textResponse = response.text;
      if (textResponse) {
        const category = textResponse.trim();
        if (categories.includes(category)) {
          return category;
        }
      }
      return null;
    } catch (error) {
      console.error("Error categorizing expense:", error);
      return null;
    }
  },

  getSpendingInsightsStream: async (transactions: Transaction[]) => {
    try {
      if(transactions.length === 0) {
        const prompt = "The user has no transaction data yet. Provide a friendly welcome message with two simple, actionable tips for getting started with tracking their finances.";
        return ai.models.generateContentStream({ model: "gemini-2.5-flash", contents: prompt });
      }
      
      const prompt = `Analyze the following recent spending data and provide three short, actionable insights for the user. Be encouraging and helpful. Present them as a short, easy-to-read summary. Data: ${JSON.stringify(sanitizeTransactionsForAI(transactions.slice(0, 20)))}`;
      
      const response = await ai.models.generateContentStream({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      return response;

    } catch (error) {
      console.error("Error getting spending insights:", error);
      throw new Error("Could not fetch spending insights.");
    }
  },

  getAIGoalSuggestion: async (transactions: Transaction[]): Promise<{ goalName: string; targetAmount: number; justification: string } | null> => {
    if (transactions.length < 5) return null;
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Based on the user's spending habits from these transactions: ${JSON.stringify(sanitizeTransactionsForAI(transactions))}, suggest one specific, measurable, achievable, relevant, and time-bound (SMART) savings goal. For example, 'Save for a New Gadget'. Present the goal with a name, a target amount in INR, and a brief justification. Respond in JSON format.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              goalName: { type: Type.STRING },
              targetAmount: { type: Type.NUMBER },
              justification: { type: Type.STRING }
            }
          }
        }
      });
      // FIX: Use robust JSON parser for the response text.
      return parseGeminiJsonResponse<{ goalName: string; targetAmount: number; justification: string }>(response.text);
    } catch (error) {
      console.error("Error getting AI goal suggestion:", error);
      return null;
    }
  },

  getAIBudgetRecommendations: async (transactions: Transaction[], categories: Category[]): Promise<{ category: string; recommendedLimit: number; }[] | null> => {
      if (transactions.length < 10) return null;
      try {
          const response = await ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: `Analyze the user's spending from these transactions: ${JSON.stringify(sanitizeTransactionsForAI(transactions))}. The available categories are ${categories.map(c => c.name).join(', ')}. Identify the top 3 spending categories. For each of these 3 categories, suggest a reasonable monthly budget limit in INR, rounded to the nearest 100. Respond in JSON format: an array of objects, each with "category" and "recommendedLimit" keys.`,
              config: {
                  responseMimeType: "application/json",
                  responseSchema: {
                      type: Type.ARRAY,
                      items: {
                          type: Type.OBJECT,
                          properties: {
                              category: { type: Type.STRING },
                              recommendedLimit: { type: Type.NUMBER }
                          }
                      }
                  }
              }
          });
          // FIX: Use robust JSON parser for the response text.
          return parseGeminiJsonResponse<{ category: string; recommendedLimit: number; }[]>(response.text);
      } catch (error) {
          console.error("Error getting AI budget recommendations:", error);
          return null;
      }
  },
  
  generateAIReport: async (reportType: string, transactions: Transaction[]) => {
    let prompt = '';
    const data = `Here is the user's transaction data: ${JSON.stringify(sanitizeTransactionsForAI(transactions))}.`;
    if (transactions.length === 0 && reportType !== 'Ask AI a Question') {
        prompt = `The user has requested a "${reportType}" report, but they have no transaction data. Explain that data is needed for this report and encourage them to add some expenses first.`;
    } else {
        switch(reportType) {
            case 'Spending Forecast':
                prompt = `Based on the following transaction data, create a spending forecast for the next 30 days. Analyze trends and predict total spending and spending per category. ${data}`;
                break;
            case 'Subscription Detector':
                prompt = `Analyze these transactions to identify potential recurring subscriptions. List the merchant, estimated monthly amount, and the date of the last transaction. ${data}`;
                break;
            case 'Financial Health Score':
                prompt = `Act as a financial advisor. Based on these transactions, calculate a 'Financial Health Score' from 1-100. Explain the score and provide three specific recommendations for improvement. ${data}`;
                break;
            case 'Financial Independence Forecaster':
                prompt = `Analyze the user's spending patterns to forecast their path to financial independence. Assume a national average income and savings rate to start. Project their FI number and potential age of achievement. Provide actionable steps to accelerate the timeline. ${data}`;
                break;
            case 'Retirement Savings Planner':
                prompt = `Based on the user's spending, project their retirement savings needs (assuming retirement at age 65). Suggest a monthly savings goal to reach this target. Provide a brief explanation of the assumptions made. ${data}`;
                break;
            case 'Anomaly Detection':
                prompt = `Scan the user's transactions for anomalies. Look for potential duplicate charges, unusually large purchases compared to their average spending in that category, or transactions at odd hours. List any suspicious transactions and explain why they were flagged. ${data}`;
                break;
            case 'Hidden Fees Finder':
                prompt = `Analyze the transaction descriptions to find potential hidden fees. Look for terms like 'service charge', 'bank fee', 'foreign transaction fee', or other non-product charges. List any transactions that may contain hidden fees. ${data}`;
                break;
            case 'Vendor Analysis':
                prompt = `Analyze spending by vendor/merchant. Identify the top 5 vendors where the user spends the most money. Show the total amount spent at each and the number of transactions. ${data}`;
                break;
            case 'Budget Recommendation':
                prompt = `Based on the user's historical spending, create a personalized monthly budget recommendation. Suggest budget amounts for their top 5 spending categories and a miscellaneous category. ${data}`;
                break;
            case 'Savings Finder':
                prompt = `Act as a savings expert. Analyze the user's spending and identify 3 concrete areas where they could potentially save money. For each area, suggest a specific action they can take. ${data}`;
                break;
            case 'Subscription Cost Optimizer':
                prompt = `Review the recurring subscriptions identified in the user's spending. For each subscription, suggest potential ways to reduce the cost, such as switching to a family plan, a lower tier, or an annual payment. ${data}`;
                break;
            case 'Meal Plan Optimizer':
                prompt = `Analyze spending in the 'Groceries' and 'Dining Out' categories. Based on the data, suggest a cost-effective weekly meal plan idea that could help them save money. ${data}`;
                break;
            case 'Tax Helper (Indian Sections)':
                 prompt = `Analyze these transactions and suggest potential tax deductions under Indian tax law sections like 80C, 80D, etc. Look for expenses related to insurance, investments, rent, and medical bills. Provide a clear disclaimer that this is not financial advice and they should consult a tax professional. ${data}`;
                break;
            case 'Emergency Fund Calculator':
                prompt = `Calculate a recommended emergency fund size for the user. Base the calculation on their average monthly spending identified from the transactions. Recommend a 3-month and a 6-month fund goal. ${data}`;
                break;
            case 'Contract Cancellation Helper':
                prompt = `The user wants to cancel a subscription. Ask the user to name the service they wish to cancel, then draft a polite but firm email template to the service's customer support to cancel the subscription and request confirmation. Use a placeholder like [Service Name]. ${data}`;
                break;
            case "'What If' Scenario Modeling":
                prompt = `The user is interested in 'What If' scenario modeling. Explain what this is and prompt them to ask a question, such as 'What if I reduce my dining out spending by $100 per month?' or 'What if I get a 10% raise?'. ${data}`;
                break;
            case 'Ask AI a Question':
                prompt = `You are a helpful financial assistant. The user wants to ask a question about their finances. Please provide a clear and concise answer based on the data provided, or general financial knowledge if no data is relevant. Let them know you're ready for their question. ${data}`;
                break;
            default:
                prompt = 'Please provide a brief summary of the financial data.';
        }
    }


    try {
        const response = await ai.models.generateContentStream({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        return response;
    } catch (error) {
        console.error(`Error generating report for ${reportType}:`, error);
        throw new Error("Could not generate AI report.");
    }
  }
};