import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  ChefHat,
  Sparkles,
  Clock,
  Users,
  Bookmark,
  Trash2,
  Loader2,
} from "lucide-react";
import type { FamilyMember, SavedRecipe } from "@shared/schema";

interface GeneratedRecipe {
  title: string;
  description: string;
  ingredients: string;
  instructions: string;
  servings: number;
  prepTime: string;
  cookTime: string;
  category: string;
}

export default function Recipes() {
  const { toast } = useToast();
  const [servings, setServings] = useState("4");
  const [mealType, setMealType] = useState("dinner");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [generatedRecipes, setGeneratedRecipes] = useState<GeneratedRecipe[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<SavedRecipe | GeneratedRecipe | null>(null);
  const [activeTab, setActiveTab] = useState<"generate" | "saved">("generate");

  const { data: members } = useQuery<FamilyMember[]>({
    queryKey: ["/api/family-members"],
    refetchInterval: 30000,
  });

  const { data: savedRecipes, isLoading: recipesLoading } = useQuery<SavedRecipe[]>({
    queryKey: ["/api/saved-recipes"],
    refetchInterval: 30000,
  });

  const generateMutation = useMutation({
    mutationFn: async (data: {
      servings: number;
      mealType: string;
      additionalNotes: string;
    }) => {
      const res = await apiRequest("POST", "/api/recipes/generate", data);
      return res.json();
    },
    onSuccess: (data: GeneratedRecipe[]) => {
      setGeneratedRecipes(data);
      toast({ title: "Recipes generated!" });
    },
    onError: () => {
      toast({ title: "Failed to generate recipes", variant: "destructive" });
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (recipe: GeneratedRecipe) => {
      const res = await apiRequest("POST", "/api/saved-recipes", recipe);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-recipes"] });
      toast({ title: "Recipe saved!" });
    },
    onError: () => {
      toast({ title: "Failed to save recipe", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/saved-recipes/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-recipes"] });
      setSelectedRecipe(null);
      toast({ title: "Recipe deleted" });
    },
  });

  const handleGenerate = () => {
    setIsGenerating(true);
    generateMutation.mutate(
      {
        servings: parseInt(servings),
        mealType,
        additionalNotes,
      },
      {
        onSettled: () => setIsGenerating(false),
      }
    );
  };

  const renderRecipeDetail = (recipe: SavedRecipe | GeneratedRecipe) => {
    const isSaved = "id" in recipe;
    return (
      <div className="space-y-4">
        <div>
          <p className="text-sm text-muted-foreground">{recipe.description}</p>
        </div>
        <div className="flex gap-4 flex-wrap">
          {recipe.prepTime && (
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>Prep: {recipe.prepTime}</span>
            </div>
          )}
          {recipe.cookTime && (
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>Cook: {recipe.cookTime}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Users className="w-4 h-4" />
            <span>{recipe.servings} servings</span>
          </div>
          {recipe.category && (
            <Badge variant="secondary">{recipe.category}</Badge>
          )}
        </div>

        <div>
          <h4 className="font-semibold text-foreground mb-2">Ingredients</h4>
          <div className="text-sm text-muted-foreground whitespace-pre-line bg-muted/40 rounded-md p-3">
            {recipe.ingredients}
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-foreground mb-2">Instructions</h4>
          <div className="text-sm text-muted-foreground whitespace-pre-line bg-muted/40 rounded-md p-3">
            {recipe.instructions}
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          {!isSaved && (
            <Button
              onClick={() => saveMutation.mutate(recipe as GeneratedRecipe)}
              disabled={saveMutation.isPending}
              data-testid="button-save-recipe"
            >
              <Bookmark className="w-4 h-4 mr-2" />
              {saveMutation.isPending ? "Saving..." : "Save Recipe"}
            </Button>
          )}
          {isSaved && (
            <Button
              variant="destructive"
              onClick={() => deleteMutation.mutate((recipe as SavedRecipe).id)}
              disabled={deleteMutation.isPending}
              data-testid="button-delete-recipe"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground" data-testid="text-page-title">
          Recipe Ideas
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Get AI-powered recipe suggestions based on your family's preferences
        </p>
      </div>

      <div className="flex gap-2">
        <Button
          variant={activeTab === "generate" ? "default" : "outline"}
          onClick={() => setActiveTab("generate")}
          data-testid="button-tab-generate"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          Generate New
        </Button>
        <Button
          variant={activeTab === "saved" ? "default" : "outline"}
          onClick={() => setActiveTab("saved")}
          data-testid="button-tab-saved"
        >
          <Bookmark className="w-4 h-4 mr-2" />
          Saved ({savedRecipes?.length || 0})
        </Button>
      </div>

      {activeTab === "generate" && (
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Servings</Label>
                  <Select value={servings} onValueChange={setServings}>
                    <SelectTrigger data-testid="select-servings">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map((n) => (
                        <SelectItem key={n} value={String(n)}>
                          {n} {n === 1 ? "serving" : "servings"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Meal Type</Label>
                  <Select value={mealType} onValueChange={setMealType}>
                    <SelectTrigger data-testid="select-meal-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="breakfast">Breakfast</SelectItem>
                      <SelectItem value="lunch">Lunch</SelectItem>
                      <SelectItem value="dinner">Dinner</SelectItem>
                      <SelectItem value="snack">Snack</SelectItem>
                      <SelectItem value="dessert">Dessert</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Additional Notes</Label>
                  <Input
                    placeholder="e.g., quick meals, budget-friendly"
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                    data-testid="input-notes"
                  />
                </div>
              </div>

              <Button
                className="mt-4 w-full sm:w-auto"
                onClick={handleGenerate}
                disabled={isGenerating || !members || members.length === 0}
                data-testid="button-generate-recipes"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating recipes...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate Recipe Ideas
                  </>
                )}
              </Button>

              {(!members || members.length === 0) && (
                <p className="text-xs text-muted-foreground mt-2">
                  Add family members and their preferences first to get personalized recipes
                </p>
              )}
            </CardContent>
          </Card>

          {generatedRecipes.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {generatedRecipes.map((recipe, idx) => (
                <Card
                  key={idx}
                  className="hover-elevate cursor-pointer"
                  onClick={() => setSelectedRecipe(recipe)}
                  data-testid={`card-generated-recipe-${idx}`}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base">{recipe.title}</CardTitle>
                      {recipe.category && (
                        <Badge variant="secondary" className="text-xs shrink-0">
                          {recipe.category}
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {recipe.description}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      {recipe.prepTime && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {recipe.prepTime}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {recipe.servings}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {generatedRecipes.length === 0 && !isGenerating && (
            <Card>
              <CardContent className="p-12 text-center">
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                    <ChefHat className="w-8 h-8 text-muted-foreground" />
                  </div>
                </div>
                <h3 className="font-semibold text-foreground mb-1">
                  Ready to cook something new?
                </h3>
                <p className="text-sm text-muted-foreground">
                  Set your preferences above and generate recipe ideas that everyone will enjoy
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {activeTab === "saved" && (
        <div>
          {recipesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-5 w-32 mb-2" />
                    <Skeleton className="h-4 w-full mb-1" />
                    <Skeleton className="h-4 w-3/4" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : savedRecipes && savedRecipes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedRecipes.map((recipe) => (
                <Card
                  key={recipe.id}
                  className="hover-elevate cursor-pointer"
                  onClick={() => setSelectedRecipe(recipe)}
                  data-testid={`card-saved-recipe-${recipe.id}`}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base">{recipe.title}</CardTitle>
                      {recipe.category && (
                        <Badge variant="secondary" className="text-xs shrink-0">
                          {recipe.category}
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {recipe.description}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      {recipe.prepTime && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {recipe.prepTime}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {recipe.servings}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                    <Bookmark className="w-8 h-8 text-muted-foreground" />
                  </div>
                </div>
                <h3 className="font-semibold text-foreground mb-1">No saved recipes</h3>
                <p className="text-sm text-muted-foreground">
                  Generate recipes and save your favorites here for easy access
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <Dialog
        open={!!selectedRecipe}
        onOpenChange={(open) => !open && setSelectedRecipe(null)}
      >
        <DialogContent className="max-w-2xl max-h-[85vh]">
          <DialogHeader>
            <DialogTitle>{selectedRecipe?.title}</DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[65vh]">
            {selectedRecipe && renderRecipeDetail(selectedRecipe)}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
