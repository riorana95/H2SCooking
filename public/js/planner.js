/**
 * planner.js — Cooking Planner page logic
 * Handles form validation, API calls, loading states, and rendering results.
 */

(function () {
  "use strict";

  // ── DOM References ─────────────────────────────────────────
  const form = document.getElementById("plannerForm");
  const generateBtn = document.getElementById("generateBtn");
  const errorBanner = document.getElementById("errorBanner");
  const errorTitle = document.getElementById("errorTitle");
  const errorMessage = document.getElementById("errorMessage");
  const errorList = document.getElementById("errorList");
  const skeleton = document.getElementById("skeleton");
  const results = document.getElementById("results");
  const mealCardsContainer = document.getElementById("mealCards");
  const resultCardsContainer = document.getElementById("resultCards");
  const nav = document.getElementById("mainNav");

  // ── Navigation scroll effect ───────────────────────────────
  window.addEventListener(
    "scroll",
    () => {
      if (window.scrollY > 50) {
        nav.classList.add("scrolled");
      } else {
        nav.classList.remove("scrolled");
      }
    },
    { passive: true }
  );

  // ── Form Submission ────────────────────────────────────────
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearErrors();

    // Collect form data
    const formData = collectFormData();

    // Validate
    const validationErrors = validateForm(formData);
    if (validationErrors.length > 0) {
      showErrors("Please fix the following issues:", validationErrors);
      return;
    }

    // Start loading
    setLoading(true);

    try {
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        // Handle API errors
        if (result.details && Array.isArray(result.details)) {
          showErrors(result.error || "Validation failed", result.details);
        } else {
          showErrors(
            result.error || "Something went wrong",
            [],
            getErrorHint(response.status)
          );
        }
        return;
      }

      if (result.success && result.data) {
        renderResults(result.data);
      } else {
        showErrors("Unexpected response format. Please try again.");
      }
    } catch (error) {
      console.error("Fetch error:", error);

      if (error.name === "TypeError" && error.message.includes("fetch")) {
        showErrors(
          "Network Error",
          [],
          "Unable to reach the server. Please check your internet connection and try again."
        );
      } else {
        showErrors(
          "Connection Error",
          [],
          "Failed to connect to the AI service. Please try again in a moment."
        );
      }
    } finally {
      setLoading(false);
    }
  });

  // ── Collect Form Data ──────────────────────────────────────
  function collectFormData() {
    return {
      budget: document.getElementById("budget").value.trim(),
      people: document.getElementById("people").value.trim(),
      diet: document.querySelector('input[name="diet"]:checked')?.value || "",
      skill:
        document.querySelector('input[name="skill"]:checked')?.value || "",
      cookingTime: document.getElementById("cookingTime").value,
      ingredients: document.getElementById("ingredients").value.trim(),
      allergies: document.getElementById("allergies").value.trim(),
    };
  }

  // ── Client-Side Validation ─────────────────────────────────
  function validateForm(data) {
    const errors = [];

    if (!data.budget || isNaN(Number(data.budget)) || Number(data.budget) <= 0) {
      errors.push("Please enter a valid daily budget (e.g., ₹500).");
      markFieldError("budget");
    } else if (Number(data.budget) < 50) {
      errors.push("Minimum budget is ₹50.");
      markFieldError("budget");
    }

    if (!data.people || isNaN(Number(data.people)) || Number(data.people) < 1) {
      errors.push("Please enter the number of people (at least 1).");
      markFieldError("people");
    }

    if (!data.diet) {
      errors.push("Please select a dietary preference.");
    }

    if (!data.skill) {
      errors.push("Please select your cooking skill level.");
    }

    if (!data.cookingTime) {
      errors.push("Please select available cooking time.");
      markFieldError("cookingTime");
    }

    if (!data.ingredients || data.ingredients.length < 3) {
      errors.push(
        "Please list at least a few ingredients you have at home."
      );
      markFieldError("ingredients");
    }

    return errors;
  }

  function markFieldError(fieldId) {
    const field = document.getElementById(fieldId);
    if (field) {
      field.classList.add("error");
      field.addEventListener(
        "focus",
        () => field.classList.remove("error"),
        { once: true }
      );
    }
  }

  // ── Error Display ──────────────────────────────────────────
  function showErrors(title, details = [], message = "") {
    errorTitle.textContent = title;

    if (message) {
      errorMessage.textContent = message;
      errorMessage.style.display = "block";
    } else {
      errorMessage.style.display = "none";
    }

    if (details.length > 0) {
      errorList.innerHTML = details.map((d) => `<li>${escapeHtml(d)}</li>`).join("");
      errorList.style.display = "block";
    } else {
      errorList.style.display = "none";
    }

    errorBanner.classList.add("visible");

    // Scroll to error
    errorBanner.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function clearErrors() {
    errorBanner.classList.remove("visible");
    errorTitle.textContent = "";
    errorMessage.textContent = "";
    errorList.innerHTML = "";

    // Clear field-level errors
    form.querySelectorAll(".error").forEach((el) => el.classList.remove("error"));
  }

  function getErrorHint(status) {
    switch (status) {
      case 429:
        return "You've made too many requests. Please wait a moment and try again.";
      case 503:
        return "The AI service is temporarily unavailable. Please try again later.";
      case 500:
        return "A server error occurred. If the issue persists, check the API key configuration.";
      default:
        return "An unexpected error occurred. Please try again.";
    }
  }

  // ── Loading State ──────────────────────────────────────────
  function setLoading(isLoading) {
    if (isLoading) {
      generateBtn.disabled = true;
      generateBtn.classList.add("btn--loading");
      skeleton.classList.add("visible");
      results.classList.remove("visible");

      // Scroll to skeleton
      setTimeout(() => {
        skeleton.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 200);
    } else {
      generateBtn.disabled = false;
      generateBtn.classList.remove("btn--loading");
      skeleton.classList.remove("visible");
    }
  }

  // ── Render Results ─────────────────────────────────────────
  function renderResults(data) {
    const { mealPlan, groceryList, substitutions, budgetAnalysis } = data;

    // Render meal cards
    renderMealCards(mealPlan);

    // Render result cards (grocery, substitutions, budget)
    renderResultCards(groceryList, substitutions, budgetAnalysis);

    // Show results
    results.classList.add("visible");

    // Scroll to results
    setTimeout(() => {
      results.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }

  // ── Meal Cards ─────────────────────────────────────────────
  function renderMealCards(mealPlan) {
    const meals = [
      { key: "breakfast", icon: "🍳", label: "Breakfast" },
      { key: "lunch", icon: "🥗", label: "Lunch" },
      { key: "dinner", icon: "🍛", label: "Dinner" },
    ];

    mealCardsContainer.innerHTML = meals
      .map(({ key, icon, label }) => {
        const meal = mealPlan[key];
        if (!meal) return "";

        const difficultyClass = getDifficultyClass(meal.difficulty);

        return `
          <article class="glass-card meal-card" id="meal-${key}">
            <div class="meal-card__header">
              <div class="meal-card__meal-type">
                <span class="meal-card__icon">${icon}</span>
                <div>
                  <span class="meal-card__label">${label}</span>
                  <h3 class="meal-card__name">${escapeHtml(meal.name)}</h3>
                </div>
              </div>
              <div class="meal-card__badges">
                <span class="badge badge--time">⏱️ ${meal.cookingTime} min</span>
                <span class="badge badge--difficulty ${difficultyClass}">${escapeHtml(meal.difficulty)}</span>
              </div>
            </div>
            <p class="meal-card__desc">${escapeHtml(meal.description)}</p>
            <div class="meal-card__ingredients">
              ${(meal.keyIngredients || [])
                .map((ing) => `<span class="ingredient-tag">${escapeHtml(ing)}</span>`)
                .join("")}
            </div>
          </article>
        `;
      })
      .join("");
  }

  function getDifficultyClass(difficulty) {
    if (!difficulty) return "";
    const d = difficulty.toLowerCase();
    if (d === "medium") return "medium";
    if (d === "hard") return "hard";
    return "";
  }

  // ── Result Cards (Grocery, Substitutions, Budget) ──────────
  function renderResultCards(groceryList, substitutions, budgetAnalysis) {
    let html = "";

    // Grocery List Card
    html += renderGroceryCard(groceryList);

    // Substitutions Card
    html += renderSubstitutionsCard(substitutions);

    // Budget Card (full width)
    html += renderBudgetCard(budgetAnalysis);

    resultCardsContainer.innerHTML = html;

    // Animate budget bar after render
    setTimeout(() => {
      const fill = document.querySelector(".budget-bar__fill");
      if (fill) {
        const pct = fill.dataset.percentage;
        fill.style.width = `${Math.min(pct, 100)}%`;
      }
    }, 100);
  }

  function renderGroceryCard(groceryList) {
    if (!groceryList || groceryList.length === 0) {
      return `
        <div class="glass-card glass-card--static result-card" id="groceryCard">
          <div class="result-card__header">
            <span class="result-card__icon">🛒</span>
            <h3 class="result-card__title">Grocery List</h3>
          </div>
          <p style="color: var(--success); font-size: var(--fs-sm);">
            ✅ You have everything you need! No extra groceries required.
          </p>
        </div>
      `;
    }

    const items = groceryList
      .map(
        (item) => `
      <li class="grocery-item">
        <span class="grocery-item__name">${escapeHtml(item.item)}</span>
        <div class="grocery-item__details">
          <span class="grocery-item__qty">${escapeHtml(item.quantity)}</span>
          <span class="grocery-item__cost">₹${item.estimatedCost}</span>
        </div>
      </li>
    `
      )
      .join("");

    return `
      <div class="glass-card glass-card--static result-card" id="groceryCard">
        <div class="result-card__header">
          <span class="result-card__icon">🛒</span>
          <h3 class="result-card__title">Grocery List</h3>
        </div>
        <ul class="grocery-list">${items}</ul>
      </div>
    `;
  }

  function renderSubstitutionsCard(substitutions) {
    if (!substitutions || substitutions.length === 0) {
      return `
        <div class="glass-card glass-card--static result-card" id="substitutionsCard">
          <div class="result-card__header">
            <span class="result-card__icon">🔄</span>
            <h3 class="result-card__title">Substitutions</h3>
          </div>
          <p style="color: var(--text-secondary); font-size: var(--fs-sm);">
            No substitutions needed for this meal plan.
          </p>
        </div>
      `;
    }

    const items = substitutions
      .map(
        (sub) => `
      <div class="substitution-item">
        <span class="substitution-item__original">${escapeHtml(sub.original)}</span>
        <span class="substitution-item__arrow">→</span>
        <span class="substitution-item__sub">${escapeHtml(sub.substitute)}</span>
        ${sub.reason ? `<span class="substitution-item__reason">${escapeHtml(sub.reason)}</span>` : ""}
      </div>
    `
      )
      .join("");

    return `
      <div class="glass-card glass-card--static result-card" id="substitutionsCard">
        <div class="result-card__header">
          <span class="result-card__icon">🔄</span>
          <h3 class="result-card__title">Substitutions</h3>
        </div>
        <div class="substitution-list">${items}</div>
      </div>
    `;
  }

  function renderBudgetCard(budget) {
    if (!budget) return "";

    const percentage = budget.budget > 0 
      ? Math.round((budget.totalEstimatedCost / budget.budget) * 100) 
      : 0;
    const isOver = budget.totalEstimatedCost > budget.budget;
    const statusClass = getStatusClass(budget.status);
    const barClass = isOver ? "over" : "";

    const tips = (budget.costSavingTips || [])
      .map((tip) => `<li>${escapeHtml(tip)}</li>`)
      .join("");

    return `
      <div class="glass-card glass-card--static result-card budget-card" id="budgetCard">
        <div class="result-card__header">
          <span class="result-card__icon">💰</span>
          <h3 class="result-card__title">Budget Analysis</h3>
        </div>

        <div class="budget-summary">
          <div class="budget-stat">
            <div class="budget-stat__value budget-stat__value--cost">₹${budget.totalEstimatedCost}</div>
            <div class="budget-stat__label">Estimated Cost</div>
          </div>
          <div class="budget-stat">
            <div class="budget-stat__value budget-stat__value--budget">₹${budget.budget}</div>
            <div class="budget-stat__label">Your Budget</div>
          </div>
          <div class="budget-stat">
            <div class="budget-stat__value" style="color: ${isOver ? "var(--danger)" : "var(--success)"}">
              ${isOver ? "-" : "+"}₹${Math.abs(budget.savings || (budget.budget - budget.totalEstimatedCost))}
            </div>
            <div class="budget-stat__label">${isOver ? "Over Budget" : "Savings"}</div>
          </div>
        </div>

        <div class="budget-bar">
          <div class="budget-bar__fill ${barClass}" data-percentage="${percentage}" style="width: 0%"></div>
        </div>

        <div style="text-align: center; margin-bottom: var(--space-4);">
          <span class="budget-status ${statusClass}">
            ${getStatusIcon(budget.status)} ${escapeHtml(budget.status)}
          </span>
        </div>

        ${tips ? `
          <h4 style="font-size: var(--fs-sm); font-weight: 600; margin-bottom: var(--space-3); color: var(--text-secondary);">
            Money-Saving Tips
          </h4>
          <ul class="cost-tips">${tips}</ul>
        ` : ""}
      </div>
    `;
  }

  function getStatusClass(status) {
    if (!status) return "budget-status--within";
    const s = status.toLowerCase();
    if (s.includes("within")) return "budget-status--within";
    if (s.includes("slightly")) return "budget-status--over";
    return "budget-status--way-over";
  }

  function getStatusIcon(status) {
    if (!status) return "✅";
    const s = status.toLowerCase();
    if (s.includes("within")) return "✅";
    if (s.includes("slightly")) return "⚠️";
    return "🔴";
  }

  // ── Utilities ──────────────────────────────────────────────
  function escapeHtml(str) {
    if (!str) return "";
    const div = document.createElement("div");
    div.textContent = String(str);
    return div.innerHTML;
  }
})();
