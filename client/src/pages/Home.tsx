import { Navigation } from "@/components/Navigation";
import { CategoryBar } from "@/components/CategoryBar";
import { PlayerCard } from "@/components/PlayerCard";
import { PlayerProfileDialog } from "@/components/PlayerProfileDialog";
import { usePlayers } from "@/hooks/use-players";
import { Loader2, Trophy, ChevronUp, Copy, Check, Archive, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo } from "react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("overall");
  const [search, setSearch] = useState("");
  const [selectedPlayer, setSelectedPlayer] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [retiredOpen, setRetiredOpen] = useState(false);
  const { data: players, isLoading, error } = usePlayers();
  const { toast } = useToast();

  const copyIp = () => {
    navigator.clipboard.writeText("melonprac.mcsh.io");
    setCopied(true);
    toast({
      description: "IP copied to clipboard!",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredPlayers = useMemo(() => {
    if (!players) return [];
    const filtered = [...players]
      .filter(p => !p.retired && p.username.toLowerCase().includes(search.toLowerCase()));

    if (activeCategory === "overall") {
      return filtered.sort((a, b) => {
        const diff = (b.points || 0) - (a.points || 0);
        if (diff !== 0) return diff;
        return a.username.localeCompare(b.username);
      });
    }
    return filtered;
  }, [players, search, activeCategory]);

  const retiredPlayers = useMemo(() => {
    if (!players) return [];
    return [...players]
      .filter(p => p.retired && p.username.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => a.username.localeCompare(b.username));
  }, [players, search]);

  const tieredPlayers = useMemo(() => {
    if (!filteredPlayers || activeCategory === "overall") return null;

    const tiers = {
      "Tier 1": [] as any[],
      "Tier 2": [] as any[],
      "Tier 3": [] as any[],
      "Tier 4": [] as any[],
      "Tier 5": [] as any[],
    };

    filteredPlayers.forEach(player => {
      const ranking = player.rankings.find((r: any) => r.category.slug === activeCategory);
      if (ranking) {
        const label = ranking.tierLabel.toUpperCase();
        if (label.includes("1")) tiers["Tier 1"].push(player);
        else if (label.includes("2")) tiers["Tier 2"].push(player);
        else if (label.includes("3")) tiers["Tier 3"].push(player);
        else if (label.includes("4")) tiers["Tier 4"].push(player);
        else tiers["Tier 5"].push(player);
      }
    });

    const getTierWeight = (tierLabel: string) => {
      const label = tierLabel.toUpperCase();
      if (label.startsWith("HT")) return 1;
      if (label.startsWith("LT")) return 2;
      return 3;
    };

    Object.keys(tiers).forEach(tierKey => {
      tiers[tierKey as keyof typeof tiers].sort((a, b) => {
        const rankingA = a.rankings.find((r: any) => r.category.slug === activeCategory);
        const rankingB = b.rankings.find((r: any) => r.category.slug === activeCategory);
        
        const weightA = getTierWeight(rankingA?.tierLabel || "");
        const weightB = getTierWeight(rankingB?.tierLabel || "");
        
        if (weightA !== weightB) return weightA - weightB;
        return a.username.localeCompare(b.username);
      });
    });

    return tiers;
  }, [filteredPlayers, activeCategory]);

  const TierColumn = ({ title, players, index }: { title: string, players: any[], index: number }) => (
    <div className="flex-1 min-w-[200px] flex flex-col gap-1">
      <div className={cn(
        "flex items-center justify-center gap-2 p-3 rounded-t-lg font-bold text-lg",
        index === 0 && "bg-yellow-500/20 text-yellow-500 border-b-2 border-yellow-500",
        index === 1 && "bg-slate-400/20 text-slate-400 border-b-2 border-slate-400",
        index === 2 && "bg-orange-700/20 text-orange-700 border-b-2 border-orange-700",
        index >= 3 && "bg-blue-900/20 text-blue-400 border-b-2 border-blue-400",
      )}>
        <Trophy className="w-5 h-5" />
        {title}
      </div>
      <div className="flex flex-col gap-0.5">
        {players.map((p) => {
          const ranking = p.rankings.find(r => r.category.slug === activeCategory);
          return (
            <div 
              key={p.id} 
              className="flex items-center justify-between p-2 bg-card/40 hover:bg-card/60 transition-colors group cursor-pointer overflow-hidden"
              onClick={() => setSelectedPlayer(p)}
            >
              <div className="flex items-center gap-3 transition-transform duration-300 group-hover:translate-x-2">
                <Avatar className="h-6 w-6 rounded-sm">
                  <AvatarImage src={p.skinUrl} />
                  <AvatarFallback>{p.username[0]}</AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium text-muted-foreground group-hover:text-white truncate max-w-[100px]">
                  {p.username}
                </span>
                
                <div className="flex items-center gap-2">
                  {ranking && (
                    <span className={cn(
                      "px-1.5 py-0.5 rounded text-[10px] font-bold uppercase",
                      ranking.tierLabel.toLowerCase().includes("ht") ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                    )}>
                      {ranking.tierLabel}
                    </span>
                  )}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="px-1.5 py-0.5 rounded bg-secondary/50 border border-white/5 text-[10px] font-bold text-primary uppercase whitespace-nowrap">
                      {p.region}
                    </div>
                  </div>
                </div>
              </div>
              <ChevronUp className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary shrink-0" />
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation search={search} onSearchChange={setSearch} />
      <CategoryBar activeCategory={activeCategory} onCategoryChange={setActiveCategory} />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Header Section */}
        {activeCategory === "overall" && (
          <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex-1">
              <motion.h1 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-4xl md:text-5xl font-display font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent mb-2"
              >
                MelonTiers Rankings
              </motion.h1>
              <p className="text-muted-foreground text-lg max-w-2xl">
                The most comprehensive competitive Minecraft PVP tier list. Track your progress, compare stats, and climb the ladder.
              </p>
            </div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-card/40 border border-white/10 rounded-xl p-4 flex flex-col gap-2 min-w-[240px]"
            >
              <span className="text-xs font-bold uppercase tracking-widest text-primary">Server IP</span>
              <div className="flex items-center justify-between gap-3 bg-black/20 rounded-lg p-2.5 border border-white/5 group">
                <code className="text-sm font-mono text-white/90">melonprac.mcsh.io</code>
                <Button 
                  size="icon" 
                  variant="ghost" 
                  className="h-8 w-8 hover:bg-primary/20 hover:text-primary transition-colors"
                  onClick={copyIp}
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Content Section */}
        <div className="space-y-4">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
              <p className="text-muted-foreground animate-pulse">Loading rankings...</p>
            </div>
          )}

          {!isLoading && activeCategory === "overall" && (
            <>
              <div className="hidden md:grid grid-cols-12 gap-4 px-4 pb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground/60">
                <div className="col-span-1 text-center">#</div>
                <div className="col-span-4">Player / Rank</div>
                <div className="col-span-2">Region</div>
                <div className="col-span-5 text-right">Top Categories</div>
              </div>
              <div className="space-y-3">
                {filteredPlayers.map((player, index) => (
                  <PlayerCard key={player.id} player={player} rank={index + 1} />
                ))}
                {filteredPlayers.length === 0 && (
                  <div className="text-center py-20 text-muted-foreground">
                    No players found matching "{search}"
                  </div>
                )}
              </div>
            </>
          )}

          {!isLoading && activeCategory !== "overall" && tieredPlayers && (
            <div className="flex flex-col lg:flex-row gap-4 overflow-x-auto pb-8">
              {Object.entries(tieredPlayers).map(([title, players], idx) => (
                <TierColumn key={title} title={title} players={players} index={idx} />
              ))}
            </div>
          )}

          {/* Retired Players Section */}
          {!isLoading && retiredPlayers.length > 0 && (
            <div className="mt-8">
              <button
                data-testid="toggle-retired-section"
                onClick={() => setRetiredOpen(prev => !prev)}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-white/10 bg-card/30 hover:bg-card/50 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <Archive className="w-5 h-5 text-muted-foreground group-hover:text-white transition-colors" />
                  <span className="font-display font-bold text-muted-foreground group-hover:text-white transition-colors">
                    Retired Players
                  </span>
                  <span className="text-xs font-bold bg-white/5 border border-white/10 text-muted-foreground px-2 py-0.5 rounded-full">
                    {retiredPlayers.length}
                  </span>
                </div>
                <ChevronDown className={cn(
                  "w-4 h-4 text-muted-foreground transition-transform duration-300",
                  retiredOpen && "rotate-180"
                )} />
              </button>

              <AnimatePresence>
                {retiredOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-2 rounded-xl border border-white/5 bg-card/20 overflow-hidden">
                      {retiredPlayers.map((player) => (
                        <div
                          key={player.id}
                          data-testid={`retired-player-${player.id}`}
                          onClick={() => setSelectedPlayer(player)}
                          className="flex items-center gap-4 px-4 py-3 border-b border-white/5 last:border-b-0 hover:bg-white/5 transition-colors cursor-pointer group opacity-60 hover:opacity-80"
                        >
                          <Avatar className="h-8 w-8 rounded-sm grayscale">
                            <AvatarImage src={player.skinUrl} alt={player.username} />
                            <AvatarFallback className="text-xs">{player.username.substring(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0 flex items-center gap-3">
                            <span className="font-medium text-sm text-muted-foreground group-hover:text-white transition-colors truncate">
                              {player.username}
                            </span>
                            <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-muted-foreground/60 shrink-0">
                              Retired
                            </span>
                            {player.region && (
                              <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-muted-foreground/50 shrink-0">
                                {player.region}
                              </span>
                            )}
                          </div>
                          <div className="hidden md:flex items-center gap-2 flex-wrap justify-end">
                            {player.rankings.map((ranking) => (
                              <span
                                key={ranking.id}
                                className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-white/5 text-muted-foreground/50 border border-white/5"
                              >
                                {ranking.category.name}: {ranking.tierLabel}
                              </span>
                            ))}
                          </div>
                          <ChevronUp className="w-4 h-4 text-muted-foreground/20 group-hover:text-muted-foreground/50 shrink-0 transition-colors" />
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-white/5 bg-background/50 backdrop-blur-sm py-8 mt-12">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            &copy; 2024 MelonTiers. Not affiliated with Mojang Studios.
          </p>
        </div>
      </footer>

      {selectedPlayer && (
        <PlayerProfileDialog 
          player={selectedPlayer} 
          isOpen={!!selectedPlayer} 
          onOpenChange={(open) => !open && setSelectedPlayer(null)}
          rank={filteredPlayers.findIndex(p => p.id === selectedPlayer.id) + 1}
        />
      )}
    </div>
  );
}
