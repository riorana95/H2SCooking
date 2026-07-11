const { GoogleGenerativeAI } = require("@google/generative-ai");

/**
 * Creates a Gemini AI service instance for generating cooking plans.
 * @param {string} apiKey - Google Gemini API key
 * @returns {Object} Service object with generateCookingPlan method
 */
function createGeminiService(apiKey) {
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please set it in your .env file."
    );
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.85,
      maxOutputTokens: 4096,
    },
  });

  /**
   * Generates a personalized cooking plan using Gemini AI.
   * @param {Object} inputs - User inputs for meal planning
   * @returns {Object} Structured cooking plan with meals, grocery list, substitutions, budget
   */
  async function generateCookingPlan(inputs) {
    const { budget, people, diet, skill, cookingTime, ingredients, allergies } =
      inputs;

    const prompt = `You are an expert Indian chef, certified nutritionist, and budget-savvy meal planner with deep knowledge of Indian cuisine and local market prices.

Generate a personalized daily cooking plan based on these inputs:

**User Profile:**
- Daily Budget: ₹${budget} (Indian Rupees) for the ENTIRE day's meals
- Number of People: ${people}
- Dietary Preference: ${diet}
- Cooking Skill Level: ${skill}
- Max Cooking Time per Meal: ${cookingTime} minutes
- Ingredients Already at Home: ${ingredients}
- Allergies / Ingredients to Avoid: ${allergies || "None specified"}

**Rules:**
1. Generate exactly 3 meals: Breakfast, Lunch, and Dinner.
2. Every dish MUST be cookable within ${cookingTime} minutes.
3. Match dish complexity to "${skill}" skill level.
4. Strictly follow "${diet}" dietary preference.
5. NEVER include any allergen: ${allergies || "none"}.
6. Prefer popular Indian dishes but include fusion/global options if suitable.
7. The grocery list must contain ONLY items NOT in the user's available ingredients: "${ingredients}".
8. Estimate costs using realistic current Indian market prices (2024-2025).
9. Substitutions should address allergies, availability, and dietary needs.
10. Budget status must honestly reflect whether the plan is affordable.

**Required JSON Response Schema:**
{
  "mealPlan": {
    "breakfast": {
      "name": "string - dish name",
      "description": "string - appetizing 1-2 sentence description",
      "cookingTime": "number - minutes to cook",
      "difficulty": "string - Easy/Medium/Hard",
      "servings": "number",
      "keyIngredients": ["array of key ingredients used"]
    },
    "lunch": {
      "name": "string",
      "description": "string",
      "cookingTime": "number",
      "difficulty": "string",
      "servings": "number",
      "keyIngredients": ["array"]
    },
    "dinner": {
      "name": "string",
      "description": "string",
      "cookingTime": "number",
      "difficulty": "string",
      "servings": "number",
      "keyIngredients": ["array"]
    }
  },
  "groceryList": [
    {
      "item": "string - ingredient name",
      "quantity": "string - amount with unit (e.g., 200g, 1 liter, 6 pieces)",
      "estimatedCost": "number - price in ₹ (INR)"
    }
  ],
  "substitutions": [
    {
      "original": "string - original ingredient",
      "substitute": "string - replacement ingredient",
      "reason": "string - why this substitution works"
    }
  ],
  "budgetAnalysis": {
    "totalEstimatedCost": "number - total grocery cost in ₹",
    "budget": ${budget},
    "status": "string - one of: Within Budget | Slightly Over Budget | Over Budget",
    "savings": "number - amount saved (budget minus cost, can be negative)",
    "costSavingTips": ["array of 2-3 practical money-saving tips"]
  }
}`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    // Parse JSON response
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (parseError) {
      // Attempt to extract JSON from potential markdown code blocks
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[1].trim());
      } else {
        // Try to find JSON object in the response
        const objMatch = text.match(/\{[\s\S]*\}/);
        if (objMatch) {
          parsed = JSON.parse(objMatch[0]);
        } else {
          throw new Error("AI returned an unparseable response. Please retry.");
        }
      }
    }

    // Validate response structure
    if (!parsed.mealPlan || !parsed.groceryList || !parsed.budgetAnalysis) {
      throw new Error("AI response is missing required sections. Please retry.");
    }

    return parsed;
  }

  return { generateCookingPlan };
}

module.exports = { createGeminiService };
