# 🍳 AI Cooking Planner

> **AI-powered daily cooking planner** that generates personalized meal plans, smart grocery lists, ingredient substitutions, and budget analysis — all powered by Google Gemini AI.

Built for the **Hack2Skills Prompt War – Warm-Up Challenge**.

---

## 🌟 Features

| Feature | Description |
|---------|-------------|
| 🍽️ **Smart Meal Plans** | AI generates Breakfast, Lunch & Dinner tailored to your skill level, time, and dietary preferences |
| 🛒 **Smart Grocery List** | Shows only the ingredients you're missing — no duplicates |
| 🔄 **Ingredient Substitutions** | Suggests alternatives for unavailable or allergen-triggering ingredients |
| 💰 **Budget Feasibility** | Estimates grocery costs, tracks budget status, and provides money-saving tips |
| 📱 **Responsive Design** | Works flawlessly on desktop, tablet, and mobile |
| ⚡ **Real AI Integration** | Every response is generated live by Google Gemini — no fake or static data |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | HTML5, CSS3 (Vanilla), JavaScript (ES6+) |
| **Backend** | Node.js, Express.js |
| **AI Model** | Google Gemini 2.0 Flash |
| **AI SDK** | `@google/generative-ai` |
| **Styling** | Custom CSS with CSS Variables, Glassmorphism, Animations |
| **Deployment** | Vercel (Serverless Functions) |
| **Font** | Inter (Google Fonts) |

---

## 🤖 AI Model & Integration

### Model Used
**Google Gemini 2.0 Flash** — a fast, capable multimodal model from Google with strong structured output capabilities.

### How GenAI is Integrated

1. **Backend Service Layer** (`lib/gemini.js`):
   - Uses the official `@google/generative-ai` Node.js SDK
   - Configures the model with `responseMimeType: 'application/json'` for reliable structured output
   - Temperature set to `0.85` for creative yet consistent meal suggestions

2. **API Endpoint** (`server/routes` → `POST /api/generate-plan`):
   - Receives validated user inputs from the frontend
   - Passes sanitized inputs to the Gemini service
   - Returns structured JSON response to the frontend

3. **Frontend** (`public/js/planner.js`):
   - Sends form data via `fetch()` to the API
   - Parses the structured response and renders it into UI components

### Prompting Approach

The prompt is structured as an **expert role prompt** with:

- **Role assignment**: "Expert Indian chef, certified nutritionist, and budget-savvy meal planner"
- **Structured inputs**: All user data is formatted clearly within the prompt
- **Explicit rules**: 10 rules governing dietary compliance, budget adherence, time constraints, and ingredient management
- **JSON schema**: A precise response schema is provided so the model returns parseable structured data
- **Constraints**: Cooking time limits, skill-appropriate difficulty, allergy avoidance, and realistic Indian market pricing

The response format is enforced both through the prompt instructions and the model's `responseMimeType: 'application/json'` configuration.

---

## 📂 Project Structure

```
Hack2skills/
├── api/
│   └── generate-plan.js        # Vercel serverless function
├── lib/
│   └── gemini.js               # Gemini AI service (shared)
├── public/
│   ├── index.html              # Landing page
│   ├── planner.html            # Cooking planner page
│   ├── css/
│   │   └── styles.css          # Complete design system
│   └── js/
│       ├── home.js             # Landing page interactions
│       └── planner.js          # Planner logic & rendering
├── server/
│   └── index.js                # Express dev server
├── .env.example                # Environment variable template
├── .gitignore                  # Git ignore rules
├── package.json                # Dependencies & scripts
├── vercel.json                 # Vercel deployment config
└── README.md                   # This file
```

---

## 🚀 Installation & Setup

### Prerequisites
- **Node.js** v18 or later
- **npm** v9 or later
- A **Google Gemini API key** (free)

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/ai-cooking-planner.git
cd ai-cooking-planner
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Get a Gemini API Key (Free)
1. Go to [Google AI Studio](https://aistudio.google.com/apikey)
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Copy the generated key

### 4. Configure Environment Variables
```bash
# Copy the template
cp .env.example .env

# Edit .env and add your API key
# GEMINI_API_KEY=your_actual_api_key_here
```

### 5. Start the Development Server
```bash
npm run dev
```

The app will be running at **http://localhost:3000**

---

## 🌐 Deployment (Vercel)

### Quick Deploy
1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and sign in
3. Click **"Add New" → "Project"**
4. Import your GitHub repository
5. Add the environment variable:
   - Key: `GEMINI_API_KEY`
   - Value: *your Gemini API key*
6. Click **Deploy**

### Manual Deploy via CLI
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variable
vercel env add GEMINI_API_KEY

# Deploy to production
vercel --prod
```

---

## 🔐 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | ✅ | Google Gemini API key from [AI Studio](https://aistudio.google.com/apikey) |
| `PORT` | ❌ | Server port (default: `3000`) |
| `NODE_ENV` | ❌ | Environment mode (default: `development`) |

> ⚠️ **Never commit your `.env` file**. It is already included in `.gitignore`.

---

## 🧪 Testing Approach

### Manual Testing Checklist

| Test Case | How to Verify |
|-----------|---------------|
| **Meal Generation** | Fill the form and click "Generate Plan" — verify 3 meals (Breakfast, Lunch, Dinner) appear |
| **Grocery List** | Check that only missing ingredients are shown (not ingredients listed as "available") |
| **Budget Calculation** | Verify the estimated cost, budget bar, and status badge are accurate |
| **Substitutions** | Test with dietary restrictions or allergies — verify relevant substitutions appear |
| **Empty Inputs** | Submit the form with empty fields — verify validation error messages |
| **Invalid Values** | Enter negative budget or zero people — verify error handling |
| **Network Error** | Disconnect internet and click Generate — verify friendly error message |
| **API Rate Limit** | Make 10+ rapid requests — verify rate limit message |
| **Responsive Layout** | Resize browser to mobile width — verify cards stack and form adjusts |
| **Loading State** | Click Generate and observe — verify skeleton loaders appear |

### API Testing (cURL)
```bash
curl -X POST http://localhost:3000/api/generate-plan \
  -H "Content-Type: application/json" \
  -d '{
    "budget": 500,
    "people": 2,
    "diet": "veg",
    "skill": "beginner",
    "cookingTime": 30,
    "ingredients": "rice, dal, onion, tomato, oil, salt, turmeric",
    "allergies": "peanuts"
  }'
```

---

## 📝 Assumptions

1. **Currency**: All prices are in Indian Rupees (₹ / INR)
2. **Cuisine**: Primarily Indian cuisine, with occasional global suggestions
3. **Market Prices**: Based on average 2024-2025 Indian retail prices
4. **Meal Structure**: Fixed 3-meal structure (Breakfast, Lunch, Dinner)
5. **Single Day**: The planner generates a plan for one day at a time
6. **Internet Required**: Active internet connection needed for AI generation
7. **API Limits**: Google Gemini free tier allows ~15 RPM (requests per minute)

---

## 🏗️ Architecture Decisions

- **Vanilla Frontend**: No framework overhead — fast loading, zero build step for static files
- **Express for Local Dev**: Simplifies local development with a single `npm run dev`
- **Vercel Serverless for Production**: Scales automatically, zero infrastructure management
- **Shared AI Service**: `lib/gemini.js` is imported by both Express server and Vercel function — single source of truth
- **Client-Side Rendering**: Results are rendered dynamically with JavaScript for a smooth SPA-like experience
- **JSON Schema Prompting**: Explicit JSON schema in the prompt ensures reliable, parseable AI responses

---

## 📄 License

MIT License — feel free to use, modify, and distribute.

---

<p align="center">
  Built with ♥ for the <strong>Hack2Skills Prompt War Challenge</strong><br/>
  Powered by <strong>Google Gemini AI</strong>
</p>
