import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertFamilyMemberSchema, insertFoodPreferenceSchema, insertSavedRecipeSchema } from "@shared/schema";
import OpenAI from "openai";
import { z } from "zod";

const generateRecipeSchema = z.object({
  servings: z.number().min(1).max(20),
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack", "dessert"]),
  additionalNotes: z.string().optional().default(""),
});

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get("/api/family-members", async (_req, res) => {
    try {
      const members = await storage.getAllFamilyMembers();
      res.json(members);
    } catch (error) {
      console.error("Error fetching family members:", error);
      res.status(500).json({ error: "Failed to fetch family members" });
    }
  });

  app.post("/api/family-members", async (req, res) => {
    try {
      const parsed = insertFamilyMemberSchema.parse(req.body);
      const member = await storage.createFamilyMember(parsed);
      res.status(201).json(member);
    } catch (error) {
      console.error("Error creating family member:", error);
      res.status(400).json({ error: "Invalid data" });
    }
  });

  app.get("/api/family-members/:id", async (req, res) => {
    try {
      const member = await storage.getFamilyMember(parseInt(req.params.id));
      if (!member) {
        return res.status(404).json({ error: "Member not found" });
      }
      res.json(member);
    } catch (error) {
      console.error("Error fetching family member:", error);
      res.status(500).json({ error: "Failed to fetch family member" });
    }
  });

  app.get("/api/family-members/:id/preferences", async (req, res) => {
    try {
      const prefs = await storage.getFoodPreferencesByMember(parseInt(req.params.id));
      res.json(prefs);
    } catch (error) {
      console.error("Error fetching member preferences:", error);
      res.status(500).json({ error: "Failed to fetch preferences" });
    }
  });

  app.delete("/api/family-members/:id", async (req, res) => {
    try {
      await storage.deleteFamilyMember(parseInt(req.params.id));
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting family member:", error);
      res.status(500).json({ error: "Failed to delete" });
    }
  });

  app.get("/api/food-preferences", async (_req, res) => {
    try {
      const prefs = await storage.getAllFoodPreferences();
      res.json(prefs);
    } catch (error) {
      console.error("Error fetching preferences:", error);
      res.status(500).json({ error: "Failed to fetch preferences" });
    }
  });

  app.post("/api/food-preferences", async (req, res) => {
    try {
      const parsed = insertFoodPreferenceSchema.parse(req.body);
      const pref = await storage.createFoodPreference(parsed);
      res.status(201).json(pref);
    } catch (error) {
      console.error("Error creating preference:", error);
      res.status(400).json({ error: "Invalid data" });
    }
  });

  app.delete("/api/food-preferences/:id", async (req, res) => {
    try {
      await storage.deleteFoodPreference(parseInt(req.params.id));
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting preference:", error);
      res.status(500).json({ error: "Failed to delete" });
    }
  });

  app.get("/api/saved-recipes", async (_req, res) => {
    try {
      const recipes = await storage.getAllSavedRecipes();
      res.json(recipes);
    } catch (error) {
      console.error("Error fetching recipes:", error);
      res.status(500).json({ error: "Failed to fetch recipes" });
    }
  });

  app.post("/api/saved-recipes", async (req, res) => {
    try {
      const parsed = insertSavedRecipeSchema.parse(req.body);
      const recipe = await storage.createSavedRecipe(parsed);
      res.status(201).json(recipe);
    } catch (error) {
      console.error("Error saving recipe:", error);
      res.status(400).json({ error: "Invalid data" });
    }
  });

  app.delete("/api/saved-recipes/:id", async (req, res) => {
    try {
      await storage.deleteSavedRecipe(parseInt(req.params.id));
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting recipe:", error);
      res.status(500).json({ error: "Failed to delete" });
    }
  });

  app.post("/api/recipes/generate", async (req, res) => {
    try {
      const parsed = generateRecipeSchema.parse(req.body);
      const { servings, mealType, additionalNotes } = parsed;

      const members = await storage.getAllFamilyMembers();
      const preferences = await storage.getAllFoodPreferences();

      const memberPrefs = members.map((member) => {
        const prefs = preferences.filter((p) => p.memberId === member.id);
        const likes = prefs.filter((p) => p.preference === "like").map((p) => `${p.foodName} (${p.portionSize || "Medium"})`);
        const dislikes = prefs.filter((p) => p.preference === "dislike").map((p) => p.foodName);
        const allergies = prefs.filter((p) => p.preference === "allergy").map((p) => p.foodName);
        return `${member.name}:\n  Likes: ${likes.join(", ") || "None listed"}\n  Dislikes: ${dislikes.join(", ") || "None listed"}\n  Allergies: ${allergies.join(", ") || "None listed"}`;
      });

      const prompt = `You are a family meal prep assistant. Generate 3 recipe ideas based on the following family preferences.

Family Members and Their Preferences:
${memberPrefs.join("\n\n")}

Requirements:
- Meal type: ${mealType}
- Servings: ${servings}
- ${additionalNotes ? `Additional notes: ${additionalNotes}` : "No additional notes"}
- IMPORTANT: Avoid any foods that family members are allergic to
- Try to include foods that family members like
- Try to avoid foods that family members dislike
- Include portion sizes and adjust ingredients for the requested servings

Respond with a JSON array of exactly 3 recipe objects. Each object must have these fields:
- title (string)
- description (string, 1-2 sentences)
- ingredients (string, list each ingredient on a new line with quantities adjusted for ${servings} servings)
- instructions (string, numbered steps)
- servings (number: ${servings})
- prepTime (string, e.g. "15 min")
- cookTime (string, e.g. "30 min")
- category (string: the meal type)

Return ONLY the JSON array, no markdown formatting.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [{ role: "user", content: prompt }],
        max_completion_tokens: 4096,
      });

      const content = response.choices[0]?.message?.content || "[]";
      let recipes;
      try {
        const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        recipes = JSON.parse(cleaned);
      } catch {
        recipes = [];
      }

      res.json(recipes);
    } catch (error) {
      console.error("Error generating recipes:", error);
      res.status(500).json({ error: "Failed to generate recipes" });
    }
  });

  return httpServer;
}
