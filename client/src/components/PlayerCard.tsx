import { Player, Ranking } from "@/hooks/use-players";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Trophy, Globe, Shield, Skull, Zap, Crosshair, Crown, Heart, Box, Flame } from "lucide-react";
import { PlayerProfileDialog } from "./PlayerProfileDialog";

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

interface PlayerCardProps {
  player: Player;
  rank: number;
}

export function PlayerCard({ player, rank }: PlayerCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleOpen = (e: any) => {
      if (e.detail.id === player.id) {
        setIsOpen(true);
      }
    };
    window.addEventListener('open-player-dialog', handleOpen as any);
    return () => window.removeEventListener('open-player-dialog', handleOpen as any);
  }, [player.id]);

  const totalPoints = player.rankings.reduce((sum, r) => {
    const label = r.tierLabel as keyof typeof RANK_POINTS;
    return sum + (RANK_POINTS[label] || 0);
  }, 0);

  const titleInfo = getTitle(totalPoints);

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

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: rank * 0.05 }}
        onClick={() => setIsOpen(true)}
        className="group relative flex items-center gap-4 p-4 rounded-xl hover:bg-card/60 hover:border-white/10 transition-all duration-300 backdrop-blur-sm cursor-pointer"
      >
        <div className="flex-shrink-0 w-8 text-center font-mono text-lg font-bold text-muted-foreground/50 group-hover:text-primary transition-colors">
          #{rank}
        </div>

        <div className="relative">
          <div className="absolute -inset-0.5 bg-gradient-to-br from-primary to-purple-600 rounded-full opacity-0 group-hover:opacity-75 blur transition duration-500"></div>
          <Avatar className="h-12 w-12 border-2 border-background relative">
            <AvatarImage src={player.skinUrl} alt={player.username} />
            <AvatarFallback className="bg-secondary text-xs">{player.username.substring(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
        </div>

        <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-6 relative overflow-hidden group/name">
            <div className="flex items-center gap-4 transition-transform duration-300 group-hover/name:translate-x-4">
              <div>
                <h3 className="font-display font-bold text-lg text-foreground truncate group-hover:text-white transition-colors">
                  {player.username}
                </h3>
                <div className="flex items-center gap-2">
                  <span className={cn("text-xs font-bold uppercase tracking-wider", titleInfo.color)}>
                    {titleInfo.name}
                  </span>
                  <span className="text-[10px] text-muted-foreground bg-white/5 px-1.5 py-0.5 rounded">
                    {totalPoints.toLocaleString()} PTS
                  </span>
                </div>
              </div>
              
              <div className="opacity-0 group-hover/name:opacity-100 transition-opacity duration-300">
                <div className="px-1.5 py-0.5 rounded bg-secondary/50 border border-white/5 text-[10px] font-bold text-primary uppercase whitespace-nowrap">
                  {player.region}
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-6 flex flex-wrap gap-3 justify-end">
            {player.rankings.map((ranking) => {
              const assetIcon = AssetMap[ranking.category.icon];
              const Icon = IconMap[ranking.category.icon] || Globe;
              return (
                <div 
                  key={ranking.id} 
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg bg-white/5 transition-colors"
                >
                  {assetIcon ? (
                    <img src={assetIcon} alt={ranking.category.name} className="w-6 h-6 object-contain" />
                  ) : (
                    <Icon className="w-6 h-6 text-primary/70" />
                  )}
                  <span className="text-xs uppercase font-bold text-muted-foreground mr-1">
                    {ranking.category.slug.substring(0, 3)}
                  </span>
                  {ranking.retired ? (
                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-muted-foreground/60">
                      Retired
                    </span>
                  ) : (
                    <span className={cn("rank-badge scale-125 origin-right", getRankStyle(ranking.tierLabel))}>
                      {ranking.tierLabel}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>

      <PlayerProfileDialog 
        player={player} 
        isOpen={isOpen} 
        onOpenChange={setIsOpen} 
        rank={rank}
      />
    </>
  );
}
