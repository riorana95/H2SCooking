const { createGeminiService } = require("../lib/gemini");

/**
 * Vercel Serverless Function: POST /api/generate-plan
 * Generates a personalized cooking plan using Google Gemini AI.
 */
module.exports = async function handler(req, res) {
  // CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Handle preflight
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  // Only allow POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  try {
    const { budget, people, diet, skill, cookingTime, ingredients, allergies } =
      req.body;

    // ── Input Validation ───────────────────────────────────
    const errors = [];

    if (!budget || isNaN(Number(budget)) || Number(budget) <= 0) {
      errors.push("Please provide a valid budget (must be a positive number).");
    }
    if (Number(budget) > 100000) {
      errors.push("Budget seems unrealistically high. Please check.");
    }
    if (!people || isNaN(Number(people)) || Number(people) <= 0) {
      errors.push("Please provide the number of people (must be at least 1).");
    }
    if (Number(people) > 50) {
      errors.push("This app supports planning for up to 50 people.");
    }
    if (!diet || !["veg", "non-veg", "vegan"].includes(diet.toLowerCase())) {
      errors.push(
        "Please select a valid dietary preference (Veg, Non-Veg, or Vegan)."
      );
    }
    if (
      !skill ||
      !["beginner", "intermediate", "expert"].includes(skill.toLowerCase())
    ) {
      errors.push(
        "Please select a valid skill level (Beginner, Intermediate, or Expert)."
      );
    }
    if (
      !cookingTime ||
      isNaN(Number(cookingTime)) ||
      Number(cookingTime) <= 0
    ) {
      errors.push("Please provide available cooking time.");
    }
    if (
      !ingredients ||
      typeof ingredients !== "string" ||
      ingredients.trim().length === 0
    ) {
      errors.push("Please list at least a few ingredients you have at home.");
    }

    if (errors.length > 0) {
      return res
        .status(400)
        .json({ error: "Validation failed", details: errors });
    }

    // ── Sanitize Inputs ────────────────────────────────────
    const sanitizedInputs = {
      budget: Math.round(Number(budget)),
      people: Math.round(Number(people)),
      diet: String(diet).trim().toLowerCase(),
      skill: String(skill).trim().toLowerCase(),
      cookingTime: Math.round(Number(cookingTime)),
      ingredients: String(ingredients).trim().substring(0, 1000),
      allergies: String(allergies || "")
        .trim()
        .substring(0, 500),
    };

    // ── Generate Plan ──────────────────────────────────────
    const geminiService = createGeminiService(process.env.GEMINI_API_KEY);
    const plan = await geminiService.generateCookingPlan(sanitizedInputs);

    return res.json({ success: true, data: plan });
  } catch (error) {
    console.error("Serverless API Error:", error.message);

    if (
      error.message?.includes("API_KEY") ||
      error.message?.includes("configured")
    ) {
      return res.status(500).json({
        error: "AI service configuration error. Please verify the API key.",
      });
    }
    if (
      error.message?.includes("quota") ||
      error.message?.includes("rate") ||
      error.message?.includes("429")
    ) {
      return res.status(429).json({
        error: "AI service rate limit reached. Please try again in a moment.",
      });
    }
    if (
      error.message?.includes("network") ||
      error.message?.includes("ENOTFOUND")
    ) {
      return res.status(503).json({
        error: "Unable to reach the AI service. Please try again.",
      });
    }

    return res.status(500).json({
      error: "Failed to generate cooking plan. Please try again.",
    });
  }
};
