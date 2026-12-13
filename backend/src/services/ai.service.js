import ai from "../config/googleAI.js";
import { ReportRepository, ChatRepository } from "../repositories/index.js";
import ReportService from "./report.service.js";
import Conversation from "../models/Conversation.js";
import { ApiError } from "../utils/index.js";
import {
  MEDICAL_SYSTEM_PROMPT,
  WEBSITE_ASSISTANT_PROMPT,
  summarizeReportPrompt,
  healthScorePrompt,
  calculateHealthScorePrompt,
  symptomsPrompt,
  medicinePrompt,
  healthTipsPrompt,
  labInterpretationPrompt,
} from "./prompts/medical.prompts.js";
import logger from "./logger.service.js";

/**
 * Configurable model id with a sensible default.
 * Set GEMINI_MODEL in the environment to switch models without code changes.
 */
export const AI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

const CONVERSATION_CONTEXT_LIMIT = Number(process.env.AI_CONTEXT_MESSAGES) || 20;

/**
 * Logs token usage when the provider reports it, so cost can be monitored.
 */
const trackUsage = (operation, response) => {
  const usage = response?.usageMetadata;

  if (!usage) {
    logger.debug(`AI usage [${operation}]: not reported`);
    return;
  }

  logger.info(
    `AI usage [${operation}] model=${AI_MODEL} ` +
      `prompt=${usage.promptTokenCount ?? "?"} ` +
      `completion=${usage.candidatesTokenCount ?? "?"} ` +
      `total=${usage.totalTokenCount ?? "?"}`
  );
};

class AIService {
  /* ==========================================
      Chat (with history persistence)
  ========================================== */

  async chat(userId, prompt) {
    if (!prompt) {
      throw new ApiError(400, "Prompt is required.");
    }

    await ChatRepository.addMessage(userId, "user", prompt);

    if (!ai) {
      const fallback = "AI service is not configured. Please set a Gemini API key in the server configuration.";
      await ChatRepository.addMessage(userId, "assistant", fallback);
      return { reply: fallback };
    }

    try {
      const response = await ai.models.generateContent({
        model: AI_MODEL,
        contents: `${MEDICAL_SYSTEM_PROMPT}\n\nUser: ${prompt}`,
      });

      trackUsage("chat", response);

      const reply = response.text;
      await ChatRepository.addMessage(userId, "assistant", reply);
      return { reply };
    } catch (error) {
      logger.error("AI Chat Error:", error?.message || error);
      const fallback = "AI request failed. Please verify the Gemini API key and try again.";
      await ChatRepository.addMessage(userId, "assistant", fallback);
      return { reply: fallback };
    }
  }

  /* ==========================================
      Chat History
  ========================================== */

  async getChatHistory(userId) {
    const chat = await ChatRepository.getOrCreate(userId);
    return { messages: chat.messages };
  }

  async clearChatHistory(userId) {
    await ChatRepository.clearChat(userId);
    return { messages: [] };
  }

  /* ==========================================
      Report Summary
  ========================================== */

  async summarizeReport(reportId, user) {
    const scope = await ReportService.getAccessFilter(user);
    const report = await ReportRepository.getReport(reportId, scope);

    if (!report) {
      throw new ApiError(404, "Report not found.");
    }

    if (!ai) {
      return {
        success: true,
        message: "AI summary is unavailable because the Gemini API key is not configured.",
      };
    }

    try {
      const response = await ai.models.generateContent({
        model: AI_MODEL,
        contents: summarizeReportPrompt(report),
      });

      trackUsage("summarizeReport", response);

      const summary = response.text;

      return ReportRepository.saveAISummary(reportId, summary, report.healthScore);
    } catch (error) {
      logger.error("AI Summarize Error:", error?.message || error);
      return {
        success: true,
        message: "AI summary failed. Please verify the Gemini API key.",
      };
    }
  }

  /* ==========================================
      Health Score
  ========================================== */

  async generateHealthScore(reportId, user) {
    const scope = await ReportService.getAccessFilter(user);
    const report = await ReportRepository.getReport(reportId, scope);

    if (!report) {
      throw new ApiError(404, "Report not found.");
    }

    if (!ai) {
      return {
        success: true,
        message: "Health score generation is unavailable because the Gemini API key is not configured.",
      };
    }

    try {
      const response = await ai.models.generateContent({
        model: AI_MODEL,
        contents: healthScorePrompt(report),
      });

      trackUsage("generateHealthScore", response);

      let score = Number(response.text);

      if (Number.isNaN(score)) {
        score = 70;
      }

      score = Math.min(100, Math.max(0, score));

      return ReportRepository.saveAISummary(reportId, report.aiSummary, score);
    } catch (error) {
      logger.error("AI Health Score Error:", error?.message || error);
      return {
        success: true,
        message: "Health score generation failed. Please verify the Gemini API key.",
      };
    }
  }

  /* ==========================================
      Standalone Health Score Calculator
  ========================================== */

  async calculateHealthScore({ age, weight, height, conditions }) {
    if (!age || !weight || !height) {
      throw new ApiError(400, "Age, weight, and height are required.");
    }

    if (!ai) {
      return {
        healthScore: {
          score: 70,
          insights: "Health score calculation unavailable.",
          risks: "AI service not configured.",
          recommendations: "Please set a Gemini API key.",
        },
      };
    }

    try {
      const response = await ai.models.generateContent({
        model: AI_MODEL,
        contents: calculateHealthScorePrompt({ age, weight, height, conditions }),
      });

      trackUsage("calculateHealthScore", response);

      let parsed;
      try {
        parsed = JSON.parse(response.text.replace(/```json|```/g, "").trim());
      } catch {
        parsed = {
          score: 70,
          insights: response.text,
          risks: "Unable to parse structured data.",
          recommendations: "Please consult with a healthcare provider for a personalized assessment.",
        };
      }

      return {
        healthScore: {
          score: Math.min(100, Math.max(0, Number(parsed.score) || 70)),
          insights: parsed.insights || response.text,
          risks: parsed.risks || "Regular monitoring recommended.",
          recommendations: parsed.recommendations || "Maintain a healthy lifestyle with regular checkups.",
        },
      };
    } catch (error) {
      logger.error("AI Health Score Calculation Error:", error?.message || error);
      return {
        healthScore: {
          score: 70,
          insights: "Unable to calculate health score at this time.",
          risks: "Please try again later.",
          recommendations: "Consult with a healthcare provider for a professional assessment.",
        },
      };
    }
  }

  /* ==========================================
      Symptom Analysis
  ========================================== */

  async analyzeSymptoms(symptoms) {
    if (!symptoms || symptoms.length === 0) {
      throw new ApiError(400, "Symptoms are required.");
    }

    if (!ai) {
      return {
        symptoms,
        analysis: "AI symptom analysis is unavailable because the Gemini API key is not configured.",
      };
    }

    try {
      const response = await ai.models.generateContent({
        model: AI_MODEL,
        contents: symptomsPrompt(symptoms),
      });

      trackUsage("analyzeSymptoms", response);

      return {
        symptoms,
        analysis: response.text,
      };
    } catch (error) {
      logger.error("AI Symptom Analysis Error:", error?.message || error);
      return {
        symptoms,
        analysis: "AI symptom analysis failed. Please verify the Gemini API key.",
      };
    }
  }

  /* ==========================================
      Medicine Information
  ========================================== */

  async medicineAdvice(medicine) {
    if (!medicine) {
      throw new ApiError(400, "Medicine name is required.");
    }

    if (!ai) {
      return {
        medicine,
        information: "AI medicine guidance is unavailable because the Gemini API key is not configured.",
      };
    }

    try {
      const response = await ai.models.generateContent({
        model: AI_MODEL,
        contents: medicinePrompt(medicine),
      });

      trackUsage("medicineAdvice", response);

      return {
        medicine,
        information: response.text,
      };
    } catch (error) {
      logger.error("AI Medicine Error:", error?.message || error);
      return {
        medicine,
        information: "AI medicine guidance failed. Please verify the Gemini API key.",
      };
    }
  }

  /* ==========================================
      Health Tips
  ========================================== */

  async healthTips(age, gender) {
    if (!ai) {
      return {
        tips: "AI health tips are unavailable because the Gemini API key is not configured.",
      };
    }

    try {
      const response = await ai.models.generateContent({
        model: AI_MODEL,
        contents: healthTipsPrompt(age, gender),
      });

      trackUsage("healthTips", response);

      return {
        tips: response.text,
      };
    } catch (error) {
      logger.error("AI Health Tips Error:", error?.message || error);
      return {
        tips: "AI health tips failed. Please verify the Gemini API key.",
      };
    }
  }

  /* ==========================================
      Website Assistant (no auth needed)
  ========================================== */

  async websiteAssistant(message) {
    if (!message) {
      throw new ApiError(400, "Message is required.");
    }

    if (!ai) {
      return {
        reply: "AI assistant is not configured. Please contact the administrator.",
      };
    }

    try {
      const response = await ai.models.generateContent({
        model: AI_MODEL,
        contents: `${WEBSITE_ASSISTANT_PROMPT}\n\nUser: ${message}`,
      });

      trackUsage("websiteAssistant", response);

      return { reply: response.text };
    } catch (error) {
      logger.error("Website Assistant Error:", error?.message || error);
      return {
        reply: "Sorry, I'm having trouble connecting right now. Please try again later.",
      };
    }
  }

  /* ==========================================
      Ask Doctor AI
  ========================================== */

  async askAI(question) {
    if (!question) {
      throw new ApiError(400, "Question is required.");
    }

    if (!ai) {
      return {
        answer: "AI assistant is unavailable because the Gemini API key is not configured.",
      };
    }

    try {
      const response = await ai.models.generateContent({
        model: AI_MODEL,
        contents: `${MEDICAL_SYSTEM_PROMPT}\n\nUser Question: ${question}`,
      });

      trackUsage("askAI", response);

      return {
        answer: response.text,
      };
    } catch (error) {
      logger.error("AI Ask Error:", error?.message || error);
      return {
        answer: "AI assistant request failed. Please verify the Gemini API key.",
      };
    }
  }

  /* ==========================================
      Conversations (Multi-Conversation)
  ========================================== */

  async listConversations(userId) {
    const conversations = await Conversation.find({ user: userId })
      .sort({ updatedAt: -1 })
      .select("title updatedAt createdAt")
      .lean();
    return conversations;
  }

  async createConversation(userId, title) {
    const conversation = await Conversation.create({
      user: userId,
      title: title || "New Conversation",
    });
    return conversation;
  }

  async getConversation(conversationId, userId) {
    const conversation = await Conversation.findOne({
      _id: conversationId,
      user: userId,
    });
    if (!conversation) throw new ApiError(404, "Conversation not found.");
    return conversation;
  }

  async renameConversation(conversationId, userId, title) {
    const conversation = await Conversation.findOneAndUpdate(
      { _id: conversationId, user: userId },
      { title },
      { new: true, runValidators: true }
    );
    if (!conversation) throw new ApiError(404, "Conversation not found.");
    return conversation;
  }

  async deleteConversation(conversationId, userId) {
    const conversation = await Conversation.findOneAndDelete({
      _id: conversationId,
      user: userId,
    });
    if (!conversation) throw new ApiError(404, "Conversation not found.");
    return { success: true, message: "Conversation deleted." };
  }

  /* ==========================================
      Conversation Chat (with context)
  ========================================== */

  async conversationChat(conversationId, userId, prompt) {
    if (!prompt) throw new ApiError(400, "Prompt is required.");

    const conversation = await this.getConversation(conversationId, userId);

    conversation.messages.push({ role: "user", content: prompt });

    if (!ai) {
      const fallback = "AI service is not configured. Please set a Gemini API key.";
      conversation.messages.push({ role: "assistant", content: fallback });
      await conversation.save();
      return { reply: fallback };
    }

    try {
      const historyContext = conversation.messages
        .slice(-CONVERSATION_CONTEXT_LIMIT)
        .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
        .join("\n");

      const response = await ai.models.generateContent({
        model: AI_MODEL,
        contents: `${MEDICAL_SYSTEM_PROMPT}\n\n${historyContext}`,
      });

      trackUsage("conversationChat", response);

      const reply = response.text;
      conversation.messages.push({ role: "assistant", content: reply });
      conversation.title = conversation.messages.length <= 2
        ? prompt.slice(0, 100)
        : conversation.title;
      await conversation.save();

      return { reply };
    } catch (error) {
      logger.error("AI Conversation Chat Error:", error?.message || error);
      const fallback = "AI request failed. Please try again.";
      conversation.messages.push({ role: "assistant", content: fallback });
      await conversation.save();
      return { reply: fallback };
    }
  }

  /* ==========================================
      Conversation Chat Streaming (SSE)
  ========================================== */

  async conversationChatStream(conversationId, userId, prompt, res) {
    if (!prompt) throw new ApiError(400, "Prompt is required.");

    const conversation = await this.getConversation(conversationId, userId);

    conversation.messages.push({ role: "user", content: prompt });

    if (!ai) {
      const fallback = "AI service is not configured. Please set a Gemini API key.";
      conversation.messages.push({ role: "assistant", content: fallback });
      await conversation.save();
      res.write(`data: ${JSON.stringify({ type: "text", content: fallback })}\n\n`);
      res.write("data: [DONE]\n\n");
      res.end();
      return;
    }

    try {
      const historyContext = conversation.messages
        .slice(-CONVERSATION_CONTEXT_LIMIT)
        .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
        .join("\n");

      const stream = await ai.models.generateContentStream({
        model: AI_MODEL,
        contents: `${MEDICAL_SYSTEM_PROMPT}\n\n${historyContext}`,
      });

      let fullReply = "";
      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          fullReply += text;
          res.write(`data: ${JSON.stringify({ type: "text", content: text })}\n\n`);
        }
      }

      conversation.messages.push({ role: "assistant", content: fullReply });
      conversation.title = conversation.messages.length <= 2
        ? prompt.slice(0, 100)
        : conversation.title;
      await conversation.save();

      res.write("data: [DONE]\n\n");
      res.end();
    } catch (error) {
      logger.error("AI Stream Error:", error?.message || error);
      const fallback = "AI request failed. Please try again.";
      conversation.messages.push({ role: "assistant", content: fallback });
      await conversation.save();
      res.write(`data: ${JSON.stringify({ type: "text", content: fallback })}\n\n`);
      res.write("data: [DONE]\n\n");
      res.end();
    }
  }

  /* ==========================================
      Lab Interpretation
  ========================================== */

  async interpretLabResults(labData) {
    const { testType, results } = labData;

    if (!testType || !results) {
      throw new ApiError(400, "Test type and results are required.");
    }

    if (!ai) {
      return {
        interpretation: "AI lab interpretation is unavailable because the Gemini API key is not configured.",
      };
    }

    try {
      const response = await ai.models.generateContent({
        model: AI_MODEL,
        contents: labInterpretationPrompt(labData),
      });

      trackUsage("interpretLabResults", response);

      return { interpretation: response.text };
    } catch (error) {
      logger.error("AI Lab Interpretation Error:", error?.message || error);
      return {
        interpretation: "AI lab interpretation failed. Please verify the Gemini API key.",
      };
    }
  }
}

export default new AIService();