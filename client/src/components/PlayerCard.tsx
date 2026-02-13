import { Player, Ranking } from "@/hooks/use-players";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface PlayerCardProps {
  player: Player;
  rank: number;
}

export function PlayerCard({ player, rank }: PlayerCardProps) {
  // Helper to determine rank style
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

  // Helper to get text color for global rank
  const getGlobalRankColor = (rankName: string) => {
    if (rankName.includes("Grandmaster")) return "text-cyan-400";
    if (rankName.includes("Master")) return "text-emerald-400";
    if (rankName.includes("Diamond")) return "text-blue-400";
    return "text-yellow-500";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: rank * 0.05 }}
      className="group relative flex items-center gap-4 p-4 rounded-xl bg-card/40 border border-white/5 hover:bg-card/60 hover:border-white/10 transition-all duration-300 backdrop-blur-sm"
    >
      {/* Rank Number */}
      <div className="flex-shrink-0 w-8 text-center font-mono text-lg font-bold text-muted-foreground/50 group-hover:text-primary transition-colors">
        #{rank}
      </div>

      {/* Avatar */}
      <div className="relative">
        <div className="absolute -inset-0.5 bg-gradient-to-br from-primary to-purple-600 rounded-full opacity-0 group-hover:opacity-75 blur transition duration-500"></div>
        <Avatar className="h-12 w-12 border-2 border-background relative">
          <AvatarImage src={player.skinUrl} alt={player.username} />
          <AvatarFallback className="bg-secondary text-xs">{player.username.substring(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
      </div>

      {/* Info Section */}
      <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        
        {/* Name & Title */}
        <div className="md:col-span-4">
          <h3 className="font-display font-bold text-lg text-foreground truncate group-hover:text-white transition-colors">
            {player.username}
          </h3>
          <div className="flex items-center gap-2">
            <span className={cn("text-xs font-bold uppercase tracking-wider", getGlobalRankColor(player.rankName))}>
              {player.rankName}
            </span>
            <span className="text-[10px] text-muted-foreground bg-white/5 px-1.5 py-0.5 rounded">
              {player.points.toLocaleString()} PTS
            </span>
          </div>
        </div>

        {/* Region */}
        <div className="md:col-span-2 flex items-center">
          <div className="px-2 py-1 rounded bg-secondary/50 border border-white/5 text-xs font-medium text-muted-foreground uppercase">
            {player.region}
          </div>
        </div>

        {/* Badges List */}
        <div className="md:col-span-6 flex flex-wrap gap-2 justify-end">
          {player.rankings.slice(0, 5).map((ranking) => (
            <div 
              key={ranking.id} 
              className="flex items-center gap-1.5 bg-background/50 pl-1.5 pr-2 py-1 rounded border border-white/5 hover:border-white/10 transition-colors"
            >
              {/* Using a simple colored dot for category visual, ideally would be the icon */}
              <div className="w-1.5 h-1.5 rounded-full bg-primary/50"></div>
              <span className="text-[10px] uppercase font-bold text-muted-foreground mr-1">
                {ranking.category.slug.substring(0, 3)}
              </span>
              <span className={cn("rank-badge", getRankStyle(ranking.tierLabel))}>
                {ranking.tierLabel}
              </span>
            </div>
          ))}
          {player.rankings.length > 5 && (
            <div className="px-2 py-1 text-[10px] text-muted-foreground bg-secondary/30 rounded border border-white/5">
              +{player.rankings.length - 5}
            </div>
          )}
        </div>
      </div>

      {/* Hover Shine Effect */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out pointer-events-none" />
    </motion.div>
  );
}
