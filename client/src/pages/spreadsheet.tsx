import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ThumbsUp, ThumbsDown, Ban, TableProperties } from "lucide-react";
import type { FamilyMember, FoodPreference } from "@shared/schema";

export default function Spreadsheet() {
  const { data: members, isLoading: membersLoading } = useQuery<FamilyMember[]>(
    {
      queryKey: ["/api/family-members"],
      refetchInterval: 30000,
    }
  );

  const { data: preferences, isLoading: prefsLoading } = useQuery<
    FoodPreference[]
  >({
    queryKey: ["/api/food-preferences"],
    refetchInterval: 30000,
  });

  const isLoading = membersLoading || prefsLoading;

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  const uniqueFoods = Array.from(
    new Set(preferences?.map((p) => p.foodName) || [])
  ).sort();

  const foodCategories = new Map<string, string>();
  preferences?.forEach((p) => {
    if (!foodCategories.has(p.foodName)) {
      foodCategories.set(p.foodName, p.category);
    }
  });

  const getPreference = (memberId: number, foodName: string) => {
    return preferences?.find(
      (p) => p.memberId === memberId && p.foodName === foodName
    );
  };

  const getPrefIcon = (pref: string) => {
    switch (pref) {
      case "like":
        return <ThumbsUp className="w-3.5 h-3.5 text-green-600 dark:text-green-400" />;
      case "dislike":
        return <ThumbsDown className="w-3.5 h-3.5 text-red-500 dark:text-red-400" />;
      case "allergy":
        return <Ban className="w-3.5 h-3.5 text-orange-500 dark:text-orange-400" />;
      default:
        return null;
    }
  };

  const getPrefBgClass = (pref: string) => {
    switch (pref) {
      case "like":
        return "bg-green-50 dark:bg-green-950/30";
      case "dislike":
        return "bg-red-50 dark:bg-red-950/30";
      case "allergy":
        return "bg-orange-50 dark:bg-orange-950/30";
      default:
        return "";
    }
  };

  const categorizedFoods = new Map<string, string[]>();
  uniqueFoods.forEach((food) => {
    const cat = foodCategories.get(food) || "Other";
    if (!categorizedFoods.has(cat)) {
      categorizedFoods.set(cat, []);
    }
    categorizedFoods.get(cat)!.push(food);
  });

  const sortedCategories = Array.from(categorizedFoods.keys()).sort();

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground" data-testid="text-page-title">
          Preference Spreadsheet
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          See everyone's food likes and dislikes at a glance
        </p>
      </div>

      <div className="flex gap-4 flex-wrap">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ThumbsUp className="w-3.5 h-3.5 text-green-600 dark:text-green-400" />
          <span>Like</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ThumbsDown className="w-3.5 h-3.5 text-red-500 dark:text-red-400" />
          <span>Dislike</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Ban className="w-3.5 h-3.5 text-orange-500 dark:text-orange-400" />
          <span>Allergy</span>
        </div>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="p-6">
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      ) : members &&
        members.length > 0 &&
        preferences &&
        preferences.length > 0 ? (
        sortedCategories.map((category) => (
          <Card key={category} data-testid={`card-category-${category}`}>
            <CardHeader className="pb-2 flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-lg">{category}</CardTitle>
              <Badge variant="outline" className="text-xs">
                {categorizedFoods.get(category)!.length} items
              </Badge>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="w-full">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-40 sticky left-0 bg-card z-10">
                        Food
                      </TableHead>
                      {members.map((member) => (
                        <TableHead key={member.id} className="text-center min-w-[100px]">
                          <div className="flex flex-col items-center gap-1">
                            <Avatar className="w-6 h-6">
                              <AvatarFallback
                                style={{ backgroundColor: member.color || "#22c55e" }}
                                className="text-white text-[10px] font-semibold"
                              >
                                {getInitials(member.name)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-xs truncate max-w-[80px]">
                              {member.name}
                            </span>
                          </div>
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categorizedFoods.get(category)!.map((food) => (
                      <TableRow key={food}>
                        <TableCell className="font-medium sticky left-0 bg-card z-10">
                          {food}
                        </TableCell>
                        {members.map((member) => {
                          const pref = getPreference(member.id, food);
                          return (
                            <TableCell
                              key={member.id}
                              className={`text-center ${pref ? getPrefBgClass(pref.preference) : ""}`}
                            >
                              {pref ? (
                                <div className="flex flex-col items-center gap-0.5">
                                  {getPrefIcon(pref.preference)}
                                  {pref.portionSize && (
                                    <span className="text-[10px] text-muted-foreground">
                                      {pref.portionSize}g
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-muted-foreground/30">--</span>
                              )}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            </CardContent>
          </Card>
        ))
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <TableProperties className="w-8 h-8 text-muted-foreground" />
              </div>
            </div>
            <h3 className="font-semibold text-foreground mb-1">No data to display</h3>
            <p className="text-sm text-muted-foreground">
              Add family members and their food preferences to see the comparison spreadsheet
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
