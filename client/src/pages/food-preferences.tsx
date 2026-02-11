import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, ThumbsUp, ThumbsDown, Ban, Utensils } from "lucide-react";
import type { FamilyMember, FoodPreference } from "@shared/schema";

const FOOD_CATEGORIES = [
  "Proteins",
  "Vegetables",
  "Fruits",
  "Grains",
  "Dairy",
  "Snacks",
  "Beverages",
  "Other",
];

const PREFERENCE_OPTIONS = [
  { value: "like", label: "Like", icon: ThumbsUp, color: "text-green-600 dark:text-green-400" },
  { value: "dislike", label: "Dislike", icon: ThumbsDown, color: "text-red-500 dark:text-red-400" },
  { value: "allergy", label: "Allergy", icon: Ban, color: "text-orange-500 dark:text-orange-400" },
];

const PORTION_SIZES = ["Small", "Medium", "Large", "Extra Large"];

export default function FoodPreferences() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [foodName, setFoodName] = useState("");
  const [category, setCategory] = useState("Other");
  const [preference, setPreference] = useState("like");
  const [portionSize, setPortionSize] = useState("Medium");
  const [selectedMember, setSelectedMember] = useState<string>("");
  const [filterMember, setFilterMember] = useState<string>("all");

  const { data: members, isLoading: membersLoading } = useQuery<FamilyMember[]>({
    queryKey: ["/api/family-members"],
    refetchInterval: 30000,
  });

  const { data: preferences, isLoading: prefsLoading } = useQuery<FoodPreference[]>({
    queryKey: ["/api/food-preferences"],
    refetchInterval: 30000,
  });

  const createMutation = useMutation({
    mutationFn: async (data: {
      memberId: number;
      foodName: string;
      category: string;
      preference: string;
      portionSize: string;
    }) => {
      const res = await apiRequest("POST", "/api/food-preferences", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/food-preferences"] });
      setOpen(false);
      setFoodName("");
      setCategory("Other");
      setPreference("like");
      setPortionSize("Medium");
      toast({ title: "Food preference added!" });
    },
    onError: () => {
      toast({ title: "Failed to add preference", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/food-preferences/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/food-preferences"] });
      toast({ title: "Preference removed" });
    },
  });

  const getInitials = (name: string) =>
    name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  const getMember = (id: number) => members?.find((m) => m.id === id);

  const filteredPrefs =
    filterMember === "all"
      ? preferences
      : preferences?.filter((p) => p.memberId === parseInt(filterMember));

  const getPreferenceIcon = (pref: string) => {
    const option = PREFERENCE_OPTIONS.find((o) => o.value === pref);
    if (!option) return null;
    const Icon = option.icon;
    return <Icon className={`w-3.5 h-3.5 ${option.color}`} />;
  };

  const getPreferenceBadgeVariant = (pref: string) => {
    if (pref === "allergy") return "destructive" as const;
    return "secondary" as const;
  };

  const isLoading = membersLoading || prefsLoading;

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-foreground" data-testid="text-page-title">
            Food Preferences
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track what each family member likes, dislikes, and is allergic to
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              disabled={!members || members.length === 0}
              data-testid="button-add-preference"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Preference
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Food Preference</DialogTitle>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (foodName.trim() && selectedMember) {
                  createMutation.mutate({
                    memberId: parseInt(selectedMember),
                    foodName: foodName.trim(),
                    category,
                    preference,
                    portionSize,
                  });
                }
              }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label>Family Member</Label>
                <Select
                  value={selectedMember}
                  onValueChange={setSelectedMember}
                >
                  <SelectTrigger data-testid="select-member">
                    <SelectValue placeholder="Select a member" />
                  </SelectTrigger>
                  <SelectContent>
                    {members?.map((m) => (
                      <SelectItem key={m.id} value={String(m.id)}>
                        {m.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="food-name">Food Name</Label>
                <Input
                  id="food-name"
                  placeholder="e.g., Chicken, Broccoli, Rice"
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                  data-testid="input-food-name"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger data-testid="select-category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FOOD_CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Portion Size</Label>
                  <Select value={portionSize} onValueChange={setPortionSize}>
                    <SelectTrigger data-testid="select-portion">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PORTION_SIZES.map((size) => (
                        <SelectItem key={size} value={size}>
                          {size}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Preference</Label>
                <div className="flex gap-2">
                  {PREFERENCE_OPTIONS.map((opt) => (
                    <Button
                      key={opt.value}
                      type="button"
                      variant={preference === opt.value ? "default" : "outline"}
                      onClick={() => setPreference(opt.value)}
                      className="flex-1"
                      data-testid={`button-pref-${opt.value}`}
                    >
                      <opt.icon className="w-4 h-4 mr-1" />
                      {opt.label}
                    </Button>
                  ))}
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={
                  !foodName.trim() ||
                  !selectedMember ||
                  createMutation.isPending
                }
                data-testid="button-submit-preference"
              >
                {createMutation.isPending ? "Adding..." : "Add Preference"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {members && members.length > 0 && (
        <Tabs
          value={filterMember}
          onValueChange={setFilterMember}
          className="w-full"
        >
          <TabsList className="flex-wrap h-auto gap-1 bg-transparent p-0">
            <TabsTrigger value="all" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground" data-testid="tab-all">
              All
            </TabsTrigger>
            {members.map((m) => (
              <TabsTrigger
                key={m.id}
                value={String(m.id)}
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                data-testid={`tab-member-${m.id}`}
              >
                {m.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-8 h-8 rounded-full" />
                  <div className="space-y-1.5 flex-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredPrefs && filteredPrefs.length > 0 ? (
        <div className="space-y-2">
          {filteredPrefs.map((pref) => {
            const member = getMember(pref.memberId);
            return (
              <Card key={pref.id} data-testid={`card-preference-${pref.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 flex-wrap">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback
                        style={{
                          backgroundColor: member?.color || "#22c55e",
                        }}
                        className="text-white text-xs font-semibold"
                      >
                        {member ? getInitials(member.name) : "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className="font-medium text-foreground"
                          data-testid={`text-food-name-${pref.id}`}
                        >
                          {pref.foodName}
                        </span>
                        <Badge variant={getPreferenceBadgeVariant(pref.preference)} className="text-xs">
                          <span className="flex items-center gap-1">
                            {getPreferenceIcon(pref.preference)}
                            {pref.preference}
                          </span>
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {pref.category}
                        </Badge>
                        {pref.portionSize && (
                          <Badge variant="outline" className="text-xs">
                            {pref.portionSize}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {member?.name}
                      </p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteMutation.mutate(pref.id)}
                      data-testid={`button-delete-pref-${pref.id}`}
                    >
                      <Trash2 className="w-4 h-4 text-muted-foreground" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <Utensils className="w-8 h-8 text-muted-foreground" />
              </div>
            </div>
            <h3 className="font-semibold text-foreground mb-1">No preferences yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {members && members.length === 0
                ? "Add family members first, then come back to set their food preferences"
                : "Start adding food preferences for your family members"}
            </p>
            {members && members.length > 0 && (
              <Button onClick={() => setOpen(true)} data-testid="button-add-first-preference">
                <Plus className="w-4 h-4 mr-2" />
                Add First Preference
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
