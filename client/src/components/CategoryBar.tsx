import { useCategories } from "@/hooks/use-categories";
import { 
  Sword, Shield, Skull, Zap, Crosshair, 
  Crown, Heart, Globe, Box, Flame 
} from "lucide-react";
import { cn } from "@/lib/utils";

import axeIcon from "@assets/axe_1771022221593.png";
import maceIcon from "@assets/mace_1771022221593.png";
import nethopIcon from "@assets/nethop_1771022221593.png";
import potIcon from "@assets/pot_1771022221593.png";
import smpIcon from "@assets/smp_1771022221593.png";
import swordIcon from "@assets/sword_1771022221594.png";
import uhcIcon from "@assets/uhc_1771022221594.png";
import v2v2Icon from "@assets/2v2_1771022221594.png";
import overallIcon from "@assets/overall_1771022221595.png";
import vanillaIcon from "@assets/vanilla_1771022221595.png";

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
        <div className="flex items-center gap-1 h-14 min-w-max">
          {categories.map((category) => {
            const assetIcon = AssetMap[category.icon];
            const isImageUrl = !!assetIcon || category.icon.startsWith('http') || category.icon.startsWith('/') || category.icon.endsWith('.png');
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
                  <img src={assetIcon || category.icon} alt={category.name} className="w-5 h-5 object-contain" />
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
