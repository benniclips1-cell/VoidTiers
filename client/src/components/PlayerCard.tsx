import { Player, Ranking } from "@/hooks/use-players";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogClose
} from "@/components/ui/dialog";
import { Trophy, Globe, X, ExternalLink, Sword, Shield, Skull, Zap, Crosshair, Crown, Heart, Box, Flame } from "lucide-react";

const RANK_POINTS = {
  'HT1': 60, 'LT1': 45, 'HT2': 30, 'LT2': 20, 'HT3': 10,
  'LT3': 6, 'HT4': 4, 'LT4': 3, 'HT5': 2, 'LT5': 1
} as const;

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
        className="group relative flex items-center gap-4 p-4 rounded-xl bg-card/40 border border-white/5 hover:bg-card/60 hover:border-white/10 transition-all duration-300 backdrop-blur-sm cursor-pointer"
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

          <div className="md:col-span-6 flex flex-wrap gap-2 justify-end">
            {player.rankings.slice(0, 5).map((ranking) => {
              const Icon = IconMap[ranking.category.icon] || Globe;
              return (
                <div 
                  key={ranking.id} 
                  className="flex items-center gap-1.5 bg-background/50 pl-1.5 pr-2 py-1 rounded border border-white/5 hover:border-white/10 transition-colors"
                >
                  <Icon className="w-3 h-3 text-primary/70" />
                  <span className="text-[10px] uppercase font-bold text-muted-foreground mr-1">
                    {ranking.category.slug.substring(0, 3)}
                  </span>
                  <span className={cn("rank-badge", getRankStyle(ranking.tierLabel))}>
                    {ranking.tierLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-md bg-[#111827] border-white/10 p-0 overflow-hidden text-white shadow-2xl">
          <div className="relative p-8 flex flex-col items-center">
            <button 
              onClick={() => setIsOpen(false)}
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

            <h2 className="text-3xl font-bold mb-2">{player.username}</h2>
            
            <div className={cn("px-4 py-1 rounded-full border text-sm font-bold uppercase tracking-widest mb-4", titleInfo.bg, titleInfo.color)}>
              {titleInfo.name}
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
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-3">Position</h4>
                <div className="bg-black/20 border border-white/5 rounded-lg p-4 flex items-center justify-between">
                  <span className="text-2xl font-bold">{rank}.</span>
                  <div className="flex items-center gap-3">
                    <Trophy className="w-5 h-5 text-yellow-500" />
                    <span className="font-bold uppercase tracking-wider">Overall</span>
                    <span className="text-muted-foreground">({totalPoints} points)</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-3">Tiers</h4>
                <div className="bg-black/20 border border-white/5 rounded-lg p-4 flex flex-wrap gap-3 justify-center">
                  {player.rankings.map((ranking) => {
                    const Icon = IconMap[ranking.category.icon] || Globe;
                    return (
                      <div key={ranking.id} className="flex flex-col items-center gap-1.5">
                        <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center p-2 border border-white/10">
                          <Icon className="w-5 h-5 text-primary" />
                        </div>
                        <span className={cn("text-[10px] px-1.5 py-0.5 rounded font-bold uppercase", getRankStyle(ranking.tierLabel))}>
                          {ranking.tierLabel}
                        </span>
                      </div>
                    );
                  })}
                  {Array.from({ length: Math.max(0, 8 - player.rankings.length) }).map((_, i) => (
                    <div key={i} className="flex flex-col items-center gap-1.5 opacity-20">
                      <div className="w-10 h-10 rounded-full bg-white/5 border border-dashed border-white/20" />
                      <span className="text-[10px] bg-white/5 px-1.5 py-0.5 rounded font-bold">-</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
