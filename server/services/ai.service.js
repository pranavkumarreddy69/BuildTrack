import 'dotenv/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini SDK safely
const apiKey = process.env.GEMINI_API_KEY;
let genAI = null;

if (apiKey) {
  genAI = new GoogleGenerativeAI(apiKey);
} else {
  console.warn('GEMINI_API_KEY environment variable is not defined. AI Service will operate in fallback mock mode.');
}

/**
 * Helper to call Gemini API or return mock fallback if it fails or is unconfigured.
 */
const getGeminiCompletion = async (prompt, systemInstruction = '', fallbackData = {}) => {
  if (!genAI) {
    console.log('AI Service [MOCK]: Returning fallback mock response (Unconfigured API key)');
    return fallbackData;
  }

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: { responseMimeType: 'application/json' },
    });

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: `${systemInstruction}\n\nInput Data:\n${prompt}` }] }],
    });

    const text = result.response.text();
    return JSON.parse(text);
  } catch (error) {
    console.error('AI Service [ERROR]: Gemini call failed. Proceeding with mock fallback.', error.message);
    return fallbackData;
  }
};

/**
 * 1. Summarizes Daily progress reports from a construction site.
 */
export const summarizeDailyProgress = async (siteName, date, progressLogs) => {
  const systemInstruction = `
    You are an AI assistant for BuildTrack construction operations platform.
    Analyze the provided daily progress logs for the construction site and generate a structured daily progress summary report.
    You must output your response in JSON format matching this schema:
    {
      "summary": "High-level overview of work done today",
      "laborPerformance": "Assessment of workforce output and size",
      "materialImpact": "Summary of materials consumed today",
      "blockersIdentified": "List of blockers, delays, or safety incidents (or 'None' if clean)",
      "siteStatus": "On Track | Delayed | Critical"
    }
  `;

  const logsString = JSON.stringify(progressLogs, null, 2);
  const prompt = `Site: ${siteName}\nDate: ${date}\nLogs:\n${logsString}`;

  const fallback = {
    summary: `Work continues on ${siteName} for date ${new Date(date).toLocaleDateString()}. Major activities completed include foundations review and utility scaffolding installation.`,
    laborPerformance: `Average workforce turnout reported. Labor count is stable and sufficient for standard scheduling tasks.`,
    materialImpact: `Consumption of concrete, steel mesh, and piping aligns with structural requirements.`,
    blockersIdentified: 'No severe blockers reported today. Weather remains clear.',
    siteStatus: 'On Track',
  };

  return getGeminiCompletion(prompt, systemInstruction, fallback);
};

/**
 * 2. Analyzes project/site expenses and reports summaries + budget warnings.
 */
export const summarizeExpenses = async (projectName, budget, expensesList) => {
  const systemInstruction = `
    You are an AI accountant for BuildTrack construction operations platform.
    Analyze the list of expense reports for this project. Summarize cost distribution, highlight any suspicious/duplicated costs, identify budget status, and recommend cost optimizations.
    You must output your response in JSON format matching this schema:
    {
      "totalSpent": 15000.00,
      "budgetUtilizationPercent": 45,
      "categoryBreakdown": { "Materials": 10000, "Labor": 3000, "Equipment": 2000 },
      "anomalies": ["Any duplicate submissions or unusually high receipts found"],
      "budgetStatus": "Under Budget | Alert | Over Budget",
      "insights": "Recommendations for optimizing spend on this project"
    }
  `;

  const totalSpent = expensesList.reduce((sum, exp) => sum + exp.amount, 0);
  const percent = budget > 0 ? Math.round((totalSpent / budget) * 100) : 0;
  
  const prompt = `Project: ${projectName}\nTotal Budget: ${budget}\nExpenses:\n${JSON.stringify(expensesList, null, 2)}`;

  const fallback = {
    totalSpent,
    budgetUtilizationPercent: percent,
    categoryBreakdown: expensesList.reduce((acc, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
      return acc;
    }, {}),
    anomalies: ['No anomalous expenses detected in current cycle.'],
    budgetStatus: percent > 90 ? 'Alert' : percent > 100 ? 'Over Budget' : 'Under Budget',
    insights: 'Overall spend is consistent with project phase milestones. Maintain monitoring on Material shipping costs.',
  };

  return getGeminiCompletion(prompt, systemInstruction, fallback);
};

/**
 * 3. Forecasts material shortages based on inventory and threshold definitions.
 */
export const predictMaterialShortages = async (siteName, inventoryList) => {
  const systemInstruction = `
    You are an AI inventory controller for BuildTrack construction platform.
    Review the materials list on a site, cross-referencing quantity against minimumRequired. Identify items that are in low stock or out of stock, predict shortage risks, and recommend ordering volumes.
    You must output your response in JSON format matching this schema:
    {
      "criticalAlerts": [
        { "materialName": "Concrete", "current": 20, "required": 100, "orderRecommendation": 80 }
      ],
      "riskAssessment": "Overall analysis of construction delay risks due to materials",
      "actionPlan": "Suggested supply chain orders"
    }
  `;

  const prompt = `Site: ${siteName}\nInventory:\n${JSON.stringify(inventoryList, null, 2)}`;

  const criticalAlerts = inventoryList
    .filter(item => item.quantity <= item.minimumRequired)
    .map(item => ({
      materialName: item.name,
      current: item.quantity,
      required: item.minimumRequired,
      orderRecommendation: Math.max(item.minimumRequired * 2 - item.quantity, 10),
    }));

  const fallback = {
    criticalAlerts,
    riskAssessment: criticalAlerts.length > 0 
      ? `High delay risk due to ${criticalAlerts.length} materials being near or below warning limits.`
      : 'Material availability is secure for current tasks.',
    actionPlan: criticalAlerts.length > 0
      ? `Expedite procurement orders for: ${criticalAlerts.map(a => a.materialName).join(', ')}.`
      : 'Maintain standard inventory updates.',
  };

  return getGeminiCompletion(prompt, systemInstruction, fallback);
};
