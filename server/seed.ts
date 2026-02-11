import { db } from "./db";
import { familyMembers, foodPreferences } from "@shared/schema";
import { sql } from "drizzle-orm";

export async function seedDatabase() {
  const existing = await db.select().from(familyMembers);
  if (existing.length > 0) return;

  console.log("Seeding database with sample data...");

  const [mom, dad, emma, jake] = await db
    .insert(familyMembers)
    .values([
      { name: "Mom", color: "#ec4899" },
      { name: "Dad", color: "#3b82f6" },
      { name: "Emma", color: "#8b5cf6" },
      { name: "Jake", color: "#22c55e" },
    ])
    .returning();

  await db.insert(foodPreferences).values([
    { memberId: mom.id, foodName: "Salmon", category: "Proteins", preference: "like", portionSize: "Medium" },
    { memberId: mom.id, foodName: "Broccoli", category: "Vegetables", preference: "like", portionSize: "Large" },
    { memberId: mom.id, foodName: "Quinoa", category: "Grains", preference: "like", portionSize: "Medium" },
    { memberId: mom.id, foodName: "Shellfish", category: "Proteins", preference: "allergy", portionSize: null },
    { memberId: mom.id, foodName: "Avocado", category: "Vegetables", preference: "like", portionSize: "Medium" },

    { memberId: dad.id, foodName: "Chicken", category: "Proteins", preference: "like", portionSize: "Large" },
    { memberId: dad.id, foodName: "Rice", category: "Grains", preference: "like", portionSize: "Large" },
    { memberId: dad.id, foodName: "Broccoli", category: "Vegetables", preference: "like", portionSize: "Medium" },
    { memberId: dad.id, foodName: "Tofu", category: "Proteins", preference: "dislike", portionSize: null },
    { memberId: dad.id, foodName: "Steak", category: "Proteins", preference: "like", portionSize: "Extra Large" },

    { memberId: emma.id, foodName: "Pasta", category: "Grains", preference: "like", portionSize: "Medium" },
    { memberId: emma.id, foodName: "Chicken", category: "Proteins", preference: "like", portionSize: "Small" },
    { memberId: emma.id, foodName: "Broccoli", category: "Vegetables", preference: "dislike", portionSize: null },
    { memberId: emma.id, foodName: "Strawberries", category: "Fruits", preference: "like", portionSize: "Large" },
    { memberId: emma.id, foodName: "Peanuts", category: "Snacks", preference: "allergy", portionSize: null },

    { memberId: jake.id, foodName: "Chicken", category: "Proteins", preference: "like", portionSize: "Large" },
    { memberId: jake.id, foodName: "Rice", category: "Grains", preference: "like", portionSize: "Large" },
    { memberId: jake.id, foodName: "Carrots", category: "Vegetables", preference: "like", portionSize: "Medium" },
    { memberId: jake.id, foodName: "Salmon", category: "Proteins", preference: "dislike", portionSize: null },
    { memberId: jake.id, foodName: "Apples", category: "Fruits", preference: "like", portionSize: "Medium" },
  ]);

  console.log("Database seeded successfully!");
}
