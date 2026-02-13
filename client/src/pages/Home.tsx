import { Navigation } from "@/components/Navigation";
import { CategoryBar } from "@/components/CategoryBar";
import { PlayerCard } from "@/components/PlayerCard";
import { usePlayers } from "@/hooks/use-players";
import { Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const { data: players, isLoading, error } = usePlayers();

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <CategoryBar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <motion.h1 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl font-display font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent mb-2"
            >
              Global Rankings
            </motion.h1>
            <p className="text-muted-foreground text-lg max-w-2xl">
              The most comprehensive competitive Minecraft PVP tier list. Track your progress, compare stats, and climb the ladder.
            </p>
          </div>

          <div className="flex gap-4">
            <div className="flex flex-col items-end">
              <span className="text-sm text-muted-foreground">Season 4 Ends In</span>
              <span className="font-mono text-primary font-bold text-xl">12d 04h 22m</span>
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="space-y-4">
          {/* Table Header - Hide on Mobile */}
          <div className="hidden md:grid grid-cols-12 gap-4 px-4 pb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground/60">
            <div className="col-span-1 text-center">#</div>
            <div className="col-span-4">Player / Rank</div>
            <div className="col-span-2">Region</div>
            <div className="col-span-5 text-right">Top Categories</div>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
              <p className="text-muted-foreground animate-pulse">Loading rankings...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-destructive">
              <AlertCircle className="w-10 h-10" />
              <p>Failed to load leaderboard. Please try again later.</p>
            </div>
          )}

          {/* Player List */}
          {players && players.length > 0 ? (
            <div className="space-y-3">
              {players.map((player, index) => (
                <PlayerCard key={player.id} player={player} rank={index + 1} />
              ))}
            </div>
          ) : !isLoading && (
            <div className="text-center py-20 bg-card/20 rounded-xl border border-dashed border-white/5">
              <p className="text-muted-foreground">No players found matching criteria.</p>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-background/50 backdrop-blur-sm py-8 mt-12">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            &copy; 2024 MCTiers. Not affiliated with Mojang Studios.
          </p>
          <div className="flex gap-6">
            <a href="#" className="text-sm text-muted-foreground hover:text-white transition-colors">Privacy</a>
            <a href="#" className="text-sm text-muted-foreground hover:text-white transition-colors">Terms</a>
            <a href="#" className="text-sm text-muted-foreground hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
