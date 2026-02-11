import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/chat";

export const familyMembers = pgTable("family_members", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  avatar: text("avatar"),
  color: text("color").notNull().default("#22c55e"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const familyMembersRelations = relations(familyMembers, ({ many }) => ({
  preferences: many(foodPreferences),
  savedRecipes: many(savedRecipes),
}));

export const foodPreferences = pgTable("food_preferences", {
  id: serial("id").primaryKey(),
  memberId: integer("member_id").notNull().references(() => familyMembers.id, { onDelete: "cascade" }),
  foodName: text("food_name").notNull(),
  category: text("category").notNull().default("other"),
  preference: text("preference").notNull().default("like"),
  portionSize: text("portion_size"),
  notes: text("notes"),
});

export const foodPreferencesRelations = relations(foodPreferences, ({ one }) => ({
  member: one(familyMembers, {
    fields: [foodPreferences.memberId],
    references: [familyMembers.id],
  }),
}));

export const savedRecipes = pgTable("saved_recipes", {
  id: serial("id").primaryKey(),
  memberId: integer("member_id").references(() => familyMembers.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  description: text("description"),
  ingredients: text("ingredients").notNull(),
  instructions: text("instructions").notNull(),
  servings: integer("servings").notNull().default(4),
  prepTime: text("prep_time"),
  cookTime: text("cook_time"),
  category: text("category"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const savedRecipesRelations = relations(savedRecipes, ({ one }) => ({
  member: one(familyMembers, {
    fields: [savedRecipes.memberId],
    references: [familyMembers.id],
  }),
}));

export const insertFamilyMemberSchema = createInsertSchema(familyMembers).omit({
  id: true,
  createdAt: true,
});

export const insertFoodPreferenceSchema = createInsertSchema(foodPreferences).omit({
  id: true,
});

export const insertSavedRecipeSchema = createInsertSchema(savedRecipes).omit({
  id: true,
  createdAt: true,
});

export type FamilyMember = typeof familyMembers.$inferSelect;
export type InsertFamilyMember = z.infer<typeof insertFamilyMemberSchema>;
export type FoodPreference = typeof foodPreferences.$inferSelect;
export type InsertFoodPreference = z.infer<typeof insertFoodPreferenceSchema>;
export type SavedRecipe = typeof savedRecipes.$inferSelect;
export type InsertSavedRecipe = z.infer<typeof insertSavedRecipeSchema>;
