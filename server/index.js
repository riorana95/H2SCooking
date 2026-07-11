require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const rateLimit = require("express-rate-limit");
const { createGeminiService } = require("../lib/gemini");

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ──────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Rate limiting: 10 requests per minute per IP
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many requests. Please wait a minute before trying again.",
  },
});
app.use("/api/", apiLimiter);

// Static files
app.use(express.static(path.join(__dirname, "..", "public")));

// ── Gemini Service ─────────────────────────────────────────
let geminiService;
try {
  geminiService = createGeminiService(process.env.GEMINI_API_KEY);
} catch (err) {
  console.error("⚠️  Gemini service failed to initialize:", err.message);
  console.error("   Please set GEMINI_API_KEY in your .env file.");
}

// ── API Routes ─────────────────────────────────────────────

/**
 * POST /api/generate-plan
 * Generates a personalized cooking plan using Gemini AI.
 */
app.post("/api/generate-plan", async (req, res) => {
  // Check if Gemini service is available
  if (!geminiService) {
    return res.status(503).json({
      error:
        "AI service is not configured. Please set the GEMINI_API_KEY environment variable.",
    });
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
      errors.push(
        "Please provide available cooking time (must be a positive number)."
      );
    }
    if (
      !ingredients ||
      typeof ingredients !== "string" ||
      ingredients.trim().length === 0
    ) {
      errors.push("Please list at least a few ingredients you have at home.");
    }

    if (errors.length > 0) {
      return res.status(400).json({ error: "Validation failed", details: errors });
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
    const plan = await geminiService.generateCookingPlan(sanitizedInputs);

    return res.json({ success: true, data: plan });
  } catch (error) {
    console.error("API Error:", error.message);

    // Categorize errors for user-friendly messages
    if (
      error.message?.includes("API_KEY") ||
      error.message?.includes("configured")
    ) {
      return res.status(500).json({
        error:
          "AI service configuration error. Please verify the API key is correct.",
      });
    }
    if (
      error.message?.includes("quota") ||
      error.message?.includes("rate") ||
      error.message?.includes("429")
    ) {
      return res.status(429).json({
        error:
          "AI service rate limit reached. Please wait a moment and try again.",
      });
    }
    if (
      error.message?.includes("network") ||
      error.message?.includes("ENOTFOUND") ||
      error.message?.includes("fetch")
    ) {
      return res.status(503).json({
        error:
          "Unable to reach the AI service. Please check your internet connection.",
      });
    }
    if (error.message?.includes("parse") || error.message?.includes("JSON")) {
      return res.status(502).json({
        error:
          "AI returned an unexpected response format. Please try generating again.",
      });
    }

    return res.status(500).json({
      error:
        "Something went wrong while generating your cooking plan. Please try again.",
    });
  }
});

// ── Page Routes ────────────────────────────────────────────
app.get("/planner", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "planner.html"));
});

// Fallback to home page
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

// ── Start Server ───────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🍳 AI Cooking Planner is running!`);
  console.log(`   Local:  http://localhost:${PORT}`);
  console.log(`   API:    http://localhost:${PORT}/api/generate-plan\n`);
});
