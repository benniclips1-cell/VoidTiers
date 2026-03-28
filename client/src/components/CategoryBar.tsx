import { useCategories } from "@/hooks/use-categories";
import { 
  Sword, Shield, Skull, Zap, Crosshair, 
  Crown, Heart, Globe, Box, Flame, Archive
} from "lucide-react";
import { cn } from "@/lib/utils";

import axeIcon from "@assets/axe_1771022870982.png";
import maceIcon from "@assets/mace_1771022870981.png";
import nethopIcon from "@assets/nethop_1771022870982.png";
import potIcon from "@assets/pot_1771022870982.png";
import smpIcon from "@assets/smp_1771022870982.png";
import swordIcon from "@assets/sword_1771022870983.png";
import uhcIcon from "@assets/uhc_1771022870983.png";
import v2v2Icon from "@assets/2v2_1771022870983.png";
import overallIcon from "@assets/overall_1771022870983.png";
import vanillaIcon from "@assets/vanilla_1771022870983.png";

// Map icon strings from DB to Lucide components or Assets
const AssetMap: Record<string, string> = {
  "axe": axeIcon,
  "mace": maceIcon,
  "nethop": nethopIcon,
  "pot": potIcon,
  "smp": smpIcon,
  "sword": swordIcon,
  "uhc": uhcIcon,
  "2v2": v2v2Icon,
  "overall": overallIcon,
  "vanilla": vanillaIcon,
};

const IconMap: Record<string, React.ElementType> = {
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
        <div className="flex items-center gap-2 h-20 min-w-max">
          {categories.map((category) => {
            const assetIcon = AssetMap[category.icon];
            const isImageUrl = !!assetIcon || category.icon.startsWith('http') || category.icon.startsWith('/') || category.icon.endsWith('.png');
            const isActive = activeCategory === category.slug;
            
            return (
              <button
                key={category.id}
                onClick={() => onCategoryChange(category.slug)}
                className={cn(
                  "flex items-center gap-3 px-6 py-3 rounded-full text-lg font-bold transition-all duration-200",
                  isActive 
                    ? "text-primary bg-primary/10" 
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                )}
              >
                {isImageUrl ? (
                  <img src={assetIcon || category.icon} alt={category.name} className="w-8 h-8 object-contain" />
                ) : (
                  (() => {
                    const Icon = IconMap[category.icon] || Globe;
                    return <Icon className={cn("w-7 h-7", isActive && "fill-primary/20")} />;
                  })()
                )}
                {category.name}
              </button>
            );
          })}

          {/* Divider */}
          <div className="w-px h-8 bg-white/10 mx-2 shrink-0" />

          {/* Retired Tab */}
          <button
            data-testid="category-retired"
            onClick={() => onCategoryChange("retired")}
            className={cn(
              "flex items-center gap-3 px-6 py-3 rounded-full text-lg font-bold transition-all duration-200",
              activeCategory === "retired"
                ? "text-gray-400 bg-white/10"
                : "text-muted-foreground hover:text-gray-300 hover:bg-white/5"
            )}
          >
            <Archive className={cn("w-7 h-7", activeCategory === "retired" && "opacity-80")} />
            Retired
          </button>
        </div>
      </div>
    </div>
  );
}
