# Pinche Dieta Meal Prep

## Overview
A family meal prep planning application where family members can track food preferences (likes, dislikes, allergies) and portion sizes, get AI-powered recipe suggestions, and view a comparison spreadsheet of everyone's preferences.

## Recent Changes
- Feb 11, 2026: Initial MVP built with family members, food preferences, AI recipe generation, and spreadsheet view.

## Project Architecture

### Tech Stack
- **Frontend**: React + TypeScript, Vite, Tailwind CSS, Shadcn UI, Wouter (routing), TanStack React Query
- **Backend**: Express.js, PostgreSQL (Drizzle ORM), OpenAI via Replit AI Integrations
- **Database**: PostgreSQL with Drizzle ORM

### Structure
```
client/src/
  App.tsx                 - Main app with sidebar layout
  components/
    app-sidebar.tsx       - Navigation sidebar
    theme-provider.tsx    - Dark/light theme
    theme-toggle.tsx      - Theme toggle button
    ui/                   - Shadcn UI components
  pages/
    family-members.tsx    - Manage family members
    food-preferences.tsx  - Track food likes/dislikes/allergies
    recipes.tsx           - AI recipe generation & saved recipes
    spreadsheet.tsx       - Cross-family preference comparison table
server/
  index.ts               - Express server entry
  routes.ts              - API routes + OpenAI recipe generation
  storage.ts             - DatabaseStorage (IStorage interface)
  db.ts                  - Drizzle database connection
  seed.ts                - Sample data seeder
shared/
  schema.ts              - Drizzle schemas (familyMembers, foodPreferences, savedRecipes)
```

### Key Features
1. **Family Members**: Add/remove family members with color-coded avatars
2. **Food Preferences**: Track likes, dislikes, allergies with portion sizes per member
3. **Recipe Ideas**: AI-generated recipes based on family preferences using OpenAI (gpt-5-mini)
4. **Spreadsheet View**: Cross-reference table showing all members' preferences side by side

### Database Tables
- `family_members`: id, name, avatar, color, created_at
- `food_preferences`: id, member_id, food_name, category, preference, portion_size, notes
- `saved_recipes`: id, member_id, title, description, ingredients, instructions, servings, prep_time, cook_time, category, created_at

## User Preferences
- No specific preferences documented yet
