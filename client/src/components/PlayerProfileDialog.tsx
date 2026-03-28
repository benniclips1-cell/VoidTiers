import { Player, Ranking } from "@/hooks/use-players";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogClose
} from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Trophy, Globe, X, ExternalLink, Shield, Skull, Zap, Crosshair, Crown, Heart, Box, Flame, Archive } from "lucide-react";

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

const RANK_POINTS = {
  'HT1': 60, 'LT1': 45, 'HT2': 30, 'LT2': 20, 'HT3': 10,
  'LT3': 6, 'HT4': 4, 'LT4': 3, 'HT5': 2, 'LT5': 1
} as const;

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

function getTitle(totalPoints: number) {
  if (totalPoints >= 300) return { name: 'Combat Grandmaster', color: 'text-cyan-400', bg: 'bg-cyan-400/10 border-cyan-400/20' };
  if (totalPoints >= 200) return { name: 'Combat Master', color: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/20' };
  if (totalPoints >= 150) return { name: 'Combat Ace', color: 'text-red-400', bg: 'bg-red-400/10 border-red-400/20' };
  if (totalPoints >= 100) return { name: 'Combat Expert', color: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/20' };
  if (totalPoints >= 50) return { name: 'Combat Veteran', color: 'text-orange-400', bg: 'bg-orange-400/10 border-orange-400/20' };
  if (totalPoints >= 25) return { name: 'Combat Skilled', color: 'text-yellow-500', bg: 'bg-yellow-500/10 border-yellow-500/20' };
  return { name: 'Combat Novice', color: 'text-muted-foreground', bg: 'bg-muted/10 border-muted/20' };
}

const getRankStyle = (tierLabel: string) => {
  const label = tierLabel.toLowerCase();
  if (label.includes("ht1")) return "rank-gold";
  if (label.includes("lt1")) return "rank-gold";
  if (label.includes("ht2")) return "rank-silver";
  if (label.includes("lt2")) return "rank-silver";
  if (label.includes("ht3")) return "rank-bronze";
  if (label.includes("lt3")) return "rank-bronze";
  return "bg-secondary text-muted-foreground border-white/5";
};

interface PlayerProfileDialogProps {
  player: Player;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  rank?: number;
}

export function PlayerProfileDialog({ player, isOpen, onOpenChange, rank }: PlayerProfileDialogProps) {
  const [hoveredRanking, setHoveredRanking] = useState<Ranking | null>(null);

  const totalPoints = player.rankings.reduce((sum, r) => {
    const label = r.tierLabel as keyof typeof RANK_POINTS;
    return sum + (RANK_POINTS[label] || 0);
  }, 0);

  const titleInfo = getTitle(totalPoints);

  const displayPoints = hoveredRanking 
    ? (RANK_POINTS[hoveredRanking.tierLabel as keyof typeof RANK_POINTS] || 0)
    : totalPoints;

  const displayLabel = hoveredRanking 
    ? hoveredRanking.category.name.toUpperCase()
    : "OVERALL";

  const displayIcon = hoveredRanking
    ? AssetMap[hoveredRanking.category.icon] || overallIcon
    : overallIcon;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-[#111827] border-white/10 p-0 overflow-hidden text-white shadow-2xl" aria-describedby={undefined}>
        <VisuallyHidden>
          <DialogTitle>{player.username}'s Profile</DialogTitle>
        </VisuallyHidden>
        <div className="relative p-8 flex flex-col items-center">
          <button 
            onClick={() => onOpenChange(false)}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/5 text-muted-foreground hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="relative mb-6">
            <div className="absolute -inset-1 bg-gradient-to-br from-primary to-purple-600 rounded-full blur-lg opacity-50"></div>
            <Avatar className="h-24 w-24 border-4 border-[#111827] relative">
              <AvatarImage src={player.skinUrl} />
              <AvatarFallback>{player.username[0]}</AvatarFallback>
            </Avatar>
          </div>

          <h2 className="text-3xl font-bold mb-2 flex items-center gap-3">
            {player.username}
            {player.retired && (
              <span className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-white/5 border border-white/10 text-muted-foreground">
                <Archive className="w-3 h-3" />
                Retired
              </span>
            )}
          </h2>
          
          <div className={cn(
            "px-4 py-1 rounded-full border text-sm font-bold uppercase tracking-widest mb-4",
            player.retired ? "bg-white/5 border-white/10 text-muted-foreground" : cn(titleInfo.bg, titleInfo.color)
          )}>
            {player.retired ? "Retired" : titleInfo.name}
          </div>

          <p className="text-muted-foreground flex items-center gap-2 mb-8 text-sm">
            {player.region === 'NA' ? 'North America' : 'Europe'}
          </p>

          <a 
            href={`https://namemc.com/profile/${player.username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-6 py-2 bg-[#1f2937] hover:bg-[#374151] rounded-lg text-sm font-medium transition-colors mb-8"
          >
            <div className="bg-black p-1 rounded">
              <span className="text-[10px] font-bold">n</span>
            </div>
            NameMC
            <ExternalLink className="w-3 h-3 ml-1 opacity-50" />
          </a>

          <div className="w-full space-y-6">
            <div className="transition-all duration-200">
              <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-3">Position</h4>
              <div className="rounded-lg p-4 flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">{rank ? `${rank}.` : '1.'}</span>
                  <div className="flex items-center gap-3">
                    <img src={displayIcon} alt={displayLabel} className="w-5 h-5 object-contain" />
                    <span className="font-bold uppercase tracking-wider">{displayLabel}</span>
                    <span className="text-muted-foreground">({displayPoints} points)</span>
                  </div>
                </div>
                {hoveredRanking && (
                  <div className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
                    {hoveredRanking.tierLabel} points
                  </div>
                )}
              </div>
            </div>

            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-3">Tiers</h4>
              <div className="rounded-lg p-4 grid grid-cols-4 gap-4 justify-items-center">
                {[
                  "vanilla", "uhc", "pot", "nethop", 
                  "smp", "sword", "axe", "mace", "ltms"
                ].map((slug) => {
                  const ranking = player.rankings.find(r => r.category.icon === slug);
                  const isRetired = ranking?.retired === true;
                  const assetIcon = AssetMap[slug] || overallIcon;
                  
                  return (
                    <div 
                      key={slug} 
                      className={cn(
                        "flex flex-col items-center gap-2 cursor-pointer group transition-all duration-200",
                        !ranking && "opacity-20 hover:opacity-40"
                      )}
                      onMouseEnter={() => ranking && !isRetired && setHoveredRanking(ranking)}
                      onMouseLeave={() => setHoveredRanking(null)}
                    >
                      <div className="flex flex-col items-center gap-1">
                        {isRetired && (
                          <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/60 bg-white/5 px-1.5 py-0.5 rounded border border-white/10">
                            Retired
                          </span>
                        )}
                        <div className={cn(
                          "w-12 h-12 rounded-full flex items-center justify-center p-2.5 border transition-all duration-200",
                          isRetired
                            ? "bg-white/5 border-white/10 opacity-50"
                            : hoveredRanking?.category.icon === slug 
                              ? "bg-white/10 border-white/30 scale-110 shadow-lg shadow-primary/20" 
                              : "bg-white/5 border-white/10"
                        )}>
                          <img src={assetIcon} alt={slug} className={cn("w-6 h-6 object-contain", isRetired && "grayscale opacity-60")} />
                        </div>
                      </div>
                      <span className={cn(
                        "text-[11px] px-2 py-0.5 rounded font-bold uppercase transition-all duration-200 min-w-[36px] text-center", 
                        isRetired
                          ? "bg-white/5 text-muted-foreground/50 border border-white/10"
                          : ranking ? getRankStyle(ranking.tierLabel) : "bg-white/5 text-muted-foreground",
                        !isRetired && hoveredRanking?.category.icon === slug ? "scale-110" : ""
                      )}>
                        {ranking ? ranking.tierLabel : "-"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

