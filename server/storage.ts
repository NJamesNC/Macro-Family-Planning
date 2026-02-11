import {
  familyMembers,
  foodPreferences,
  savedRecipes,
  type FamilyMember,
  type InsertFamilyMember,
  type FoodPreference,
  type InsertFoodPreference,
  type SavedRecipe,
  type InsertSavedRecipe,
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getAllFamilyMembers(): Promise<FamilyMember[]>;
  getFamilyMember(id: number): Promise<FamilyMember | undefined>;
  createFamilyMember(member: InsertFamilyMember): Promise<FamilyMember>;
  deleteFamilyMember(id: number): Promise<void>;

  getAllFoodPreferences(): Promise<FoodPreference[]>;
  getFoodPreferencesByMember(memberId: number): Promise<FoodPreference[]>;
  createFoodPreference(pref: InsertFoodPreference): Promise<FoodPreference>;
  deleteFoodPreference(id: number): Promise<void>;

  getAllSavedRecipes(): Promise<SavedRecipe[]>;
  getSavedRecipe(id: number): Promise<SavedRecipe | undefined>;
  createSavedRecipe(recipe: InsertSavedRecipe): Promise<SavedRecipe>;
  deleteSavedRecipe(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getAllFamilyMembers(): Promise<FamilyMember[]> {
    return db.select().from(familyMembers).orderBy(familyMembers.createdAt);
  }

  async getFamilyMember(id: number): Promise<FamilyMember | undefined> {
    const [member] = await db.select().from(familyMembers).where(eq(familyMembers.id, id));
    return member || undefined;
  }

  async createFamilyMember(member: InsertFamilyMember): Promise<FamilyMember> {
    const [created] = await db.insert(familyMembers).values(member).returning();
    return created;
  }

  async deleteFamilyMember(id: number): Promise<void> {
    await db.delete(foodPreferences).where(eq(foodPreferences.memberId, id));
    await db.delete(familyMembers).where(eq(familyMembers.id, id));
  }

  async getAllFoodPreferences(): Promise<FoodPreference[]> {
    return db.select().from(foodPreferences);
  }

  async getFoodPreferencesByMember(memberId: number): Promise<FoodPreference[]> {
    return db.select().from(foodPreferences).where(eq(foodPreferences.memberId, memberId));
  }

  async createFoodPreference(pref: InsertFoodPreference): Promise<FoodPreference> {
    const [created] = await db.insert(foodPreferences).values(pref).returning();
    return created;
  }

  async deleteFoodPreference(id: number): Promise<void> {
    await db.delete(foodPreferences).where(eq(foodPreferences.id, id));
  }

  async getAllSavedRecipes(): Promise<SavedRecipe[]> {
    return db.select().from(savedRecipes).orderBy(savedRecipes.createdAt);
  }

  async getSavedRecipe(id: number): Promise<SavedRecipe | undefined> {
    const [recipe] = await db.select().from(savedRecipes).where(eq(savedRecipes.id, id));
    return recipe || undefined;
  }

  async createSavedRecipe(recipe: InsertSavedRecipe): Promise<SavedRecipe> {
    const [created] = await db.insert(savedRecipes).values(recipe).returning();
    return created;
  }

  async deleteSavedRecipe(id: number): Promise<void> {
    await db.delete(savedRecipes).where(eq(savedRecipes.id, id));
  }
}

export const storage = new DatabaseStorage();
