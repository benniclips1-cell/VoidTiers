import { useCategories } from "@/hooks/use-categories";
import { 
  Sword, Shield, Skull, Zap, Crosshair, 
  Crown, Heart, Globe, Box, Flame 
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

// Map icon strings from DB to Lucide components
const IconMap: Record<string, React.ElementType> = {
  "sword": Sword,
  "shield": Shield,
  "skull": Skull,
  "zap": Zap,
  "crosshair": Crosshair,
  "crown": Crown,
  "heart": Heart,
  "globe": Globe,
  "box": Box,
  "flame": Flame,
};

export function CategoryBar({ 
  activeCategory, 
  onCategoryChange 
}: { 
  activeCategory: string, 
  onCategoryChange: (slug: string) => void 
}) {
  const { data: categories } = useCategories();

  if (!categories) return (
    <div className="h-14 bg-secondary/20 animate-pulse border-b border-white/5" />
  );

  return (
    <div className="border-b border-white/5 bg-background/50 backdrop-blur-sm overflow-x-auto">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-1 h-14 min-w-max">
          {categories.map((category) => {
            const isImageUrl = category.icon.startsWith('http') || category.icon.startsWith('/') || category.icon.endsWith('.png');
            const isActive = activeCategory === category.slug;
            
            return (
              <button
                key={category.id}
                onClick={() => onCategoryChange(category.slug)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200",
                  isActive 
                    ? "bg-primary/10 text-primary ring-1 ring-primary/20" 
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                )}
              >
                {isImageUrl ? (
                  <img src={category.icon} alt={category.name} className="w-5 h-5 object-contain" />
                ) : (
                  (() => {
                    const Icon = IconMap[category.icon] || Globe;
                    return <Icon className={cn("w-4 h-4", isActive && "fill-primary/20")} />;
                  })()
                )}
                {category.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
