import { db } from "./db";
import { familyMembers, foodPreferences } from "@shared/schema";
import { sql } from "drizzle-orm";

export async function seedDatabase() {
  const existing = await db.select().from(familyMembers);
  if (existing.length > 0) return;

  console.log("Seeding database with sample data...");

  const [roger, james, sonia, luisana] = await db
    .insert(familyMembers)
    .values([
      { name: "Roger", color: "#ef4444" },
      { name: "James", color: "#1e293b" },
      { name: "Sonia", color: "#f97316" },
      { name: "Luisana", color: "#ec4899" },
    ])
    .returning();

  await db.insert(foodPreferences).values([
    { memberId: roger.id, foodName: "Salmon", category: "Proteins", preference: "like", portionSize: "Medium" },
    { memberId: roger.id, foodName: "Broccoli", category: "Vegetables", preference: "like", portionSize: "Large" },
    { memberId: roger.id, foodName: "Quinoa", category: "Grains", preference: "like", portionSize: "Medium" },
    { memberId: roger.id, foodName: "Shellfish", category: "Proteins", preference: "allergy", portionSize: null },
    { memberId: roger.id, foodName: "Avocado", category: "Vegetables", preference: "like", portionSize: "Medium" },

    { memberId: james.id, foodName: "Chicken", category: "Proteins", preference: "like", portionSize: "Large" },
    { memberId: james.id, foodName: "Rice", category: "Grains", preference: "like", portionSize: "Large" },
    { memberId: james.id, foodName: "Broccoli", category: "Vegetables", preference: "like", portionSize: "Medium" },
    { memberId: james.id, foodName: "Tofu", category: "Proteins", preference: "dislike", portionSize: null },
    { memberId: james.id, foodName: "Steak", category: "Proteins", preference: "like", portionSize: "Extra Large" },

    { memberId: sonia.id, foodName: "Pasta", category: "Grains", preference: "like", portionSize: "Medium" },
    { memberId: sonia.id, foodName: "Chicken", category: "Proteins", preference: "like", portionSize: "Small" },
    { memberId: sonia.id, foodName: "Broccoli", category: "Vegetables", preference: "dislike", portionSize: null },
    { memberId: sonia.id, foodName: "Strawberries", category: "Fruits", preference: "like", portionSize: "Large" },
    { memberId: sonia.id, foodName: "Peanuts", category: "Snacks", preference: "allergy", portionSize: null },

    { memberId: luisana.id, foodName: "Chicken", category: "Proteins", preference: "like", portionSize: "Large" },
    { memberId: luisana.id, foodName: "Rice", category: "Grains", preference: "like", portionSize: "Large" },
    { memberId: luisana.id, foodName: "Carrots", category: "Vegetables", preference: "like", portionSize: "Medium" },
    { memberId: luisana.id, foodName: "Salmon", category: "Proteins", preference: "dislike", portionSize: null },
    { memberId: luisana.id, foodName: "Apples", category: "Fruits", preference: "like", portionSize: "Medium" },
  ]);

  console.log("Database seeded successfully!");
}
