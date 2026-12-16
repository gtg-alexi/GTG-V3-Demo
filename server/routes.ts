import type { Express } from "express";
import { createServer, type Server } from "http";
import Anthropic from "@anthropic-ai/sdk";
import { gardenRequestSchema, gardenResourceInstructions } from "../shared/garden-request";

const anthropic = new Anthropic({
  apiKey: process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_ANTHROPIC_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post("/api/generate-garden-plan", async (req, res) => {
    try {
      const parsed = gardenRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: "Please check your garden details",
          issues: parsed.error.flatten().fieldErrors,
        });
      }
      const {
        location,
        gardenSpace,
        householdSize,
        budget,
        timeAvailable,
        producePreferences,
        experienceLevel,
        existingTools,
        ownedTools,
        additionalNotes,
      } = parsed.data;

      const prompt = `You are an expert gardening advisor for Green Thumb Gardening. Generate a comprehensive, personalized garden plan based on the following user information:

**Location:** ${location}
**Available Garden Space:** ${gardenSpace} square feet
**Household Size:** ${householdSize === "10+" ? "10 or more" : householdSize} people. Tailor crop quantities and harvest expectations to this household while respecting available space, time, and budget. Be honest if the garden can only supplement their needs.
**Budget:** $${budget}
**Time Available:** ${timeAvailable}
**Produce Preferences:** ${producePreferences}
**Experience Level:** ${experienceLevel}
**Existing Tools/Setup:** ${existingTools || "None specified"}
**Additional Notes:** ${additionalNotes || "None"}

${gardenResourceInstructions(budget, ownedTools)}

Please provide a detailed, well-structured garden plan in the following JSON format. Be specific and practical for their location and experience level. Never use em dashes in any text; use commas, colons or separate sentences instead. Bias toward heirloom, organic, and specialty crops if the budget allows:

{
  "gardenOverview": {
    "title": "string - creative name for their garden",
    "summary": "string - 2-3 sentence overview of the plan",
    "feasibilityScore": "number 1-10",
    "bestSeason": "string"
  },
  "recommendedPlants": [
    {
      "name": "string",
      "variety": "string - specific variety recommendation",
      "type": "vegetable|herb|fruit|flower|pollinator",
      "spacing": "string",
      "sunNeeds": "full sun|partial shade|full shade",
      "waterNeeds": "low|medium|high",
      "daysToHarvest": "number or range as string",
      "notes": "string - why this plant suits them",
      "isHeirloom": "boolean",
      "isOrganic": "boolean"
    }
  ],
  "setupInstructions": [
    {
      "step": "number",
      "title": "string",
      "description": "string",
      "estimatedTime": "string",
      "tips": "string"
    }
  ],
  "shoppingList": [
    {
      "category": "seeds|soil|tools|containers|amendments|other",
      "item": "string",
      "quantity": "string",
      "estimatedCost": "number",
      "priority": "essential|recommended|optional",
      "notes": "string"
    }
  ],
  "plantingCalendar": [
    {
      "month": "string",
      "activities": ["string"],
      "plantsToStart": ["string"],
      "plantsToTransplant": ["string"],
      "plantsToHarvest": ["string"]
    }
  ],
  "careSchedule": {
    "watering": {
      "frequency": "string",
      "amount": "string",
      "tips": ["string"]
    },
    "fertilizing": {
      "schedule": "string",
      "recommendations": ["string"]
    },
    "maintenance": ["string"]
  },
  "pollinatorPlants": [
    {
      "name": "string",
      "benefit": "string",
      "bloomSeason": "string"
    }
  ],
  "pestDeterrents": [
    {
      "plant": "string",
      "deters": "string",
      "placement": "string"
    }
  ],
  "budgetBreakdown": {
    "totalEstimated": "number",
    "categories": [
      {
        "name": "string",
        "amount": "number"
      }
    ]
  },
  "beginnerTips": ["string"]
}

Make the plan realistic, encouraging, and tailored specifically to their location (consider local climate, frost dates, and regional conditions). Include 6-10 recommended plants if space permits, 4-6 setup steps, only necessary shopping list items (normally 8-15, but fewer or none when budget or owned inventory calls for it), and a full 12-month planting calendar. Resource constraints take priority over all item counts. Return ONLY the JSON, no additional text.`;

      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 8000,
        messages: [{ role: "user", content: prompt }],
      });

      const content = message.content[0];
      if (content.type !== "text") {
        return res.status(500).json({ error: "Unexpected response type from AI" });
      }

      let planData;
      try {
        const jsonText = content.text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        planData = JSON.parse(jsonText);
      } catch {
        return res.status(500).json({ error: "Failed to parse AI response" });
      }

      res.json({ plan: planData });
    } catch (error) {
      console.error("Error generating garden plan:", error);
      res.status(500).json({ error: "Failed to generate garden plan" });
    }
  });

  return httpServer;
}
