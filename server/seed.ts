import { db } from "./db";
import { familyMembers } from "@shared/schema";

export async function seedDatabase() {
  const existing = await db.select().from(familyMembers);
  if (existing.length > 0) return;

  console.log("Seeding database with sample data...");

  await db
    .insert(familyMembers)
    .values([
      { name: "Roger", color: "#ef4444" },
      { name: "James", color: "#1e293b" },
      { name: "Sonia", color: "#f97316" },
      { name: "Luisana", color: "#ec4899" },
    ]);

  console.log("Database seeded successfully!");
}
