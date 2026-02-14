import { Navigation } from "@/components/Navigation";
import { motion } from "framer-motion";
import { Trophy, Star, Shield, Info as InfoIcon } from "lucide-react";
import { useState } from "react";

export default function Info() {
  const [search, setSearch] = useState("");

  const rankTitles = [
    { points: "0-24", title: "Combat Novice", color: "text-slate-400" },
    { points: "25-49", title: "Combat Skilled", color: "text-yellow-500" },
    { points: "50-99", title: "Combat Veteran", color: "text-orange-400" },
    { points: "100-149", title: "Combat Expert", color: "text-blue-400" },
    { points: "150-199", title: "Combat Ace", color: "text-red-400" },
    { points: "200-299", title: "Combat Master", color: "text-emerald-400" },
    { points: "300+", title: "Combat Grandmaster", color: "text-cyan-400" },
  ];

  const tierPoints = [
    { tier: "HT1", points: "60", description: "High Tier 1" },
    { tier: "LT1", points: "45", description: "Low Tier 1" },
    { tier: "HT2", points: "30", description: "High Tier 2" },
    { tier: "LT2", points: "20", description: "Low Tier 2" },
    { tier: "HT3", points: "10", description: "High Tier 3" },
    { tier: "LT3", points: "6", description: "Low Tier 3" },
    { tier: "HT4", points: "4", description: "High Tier 4" },
    { tier: "LT4", points: "3", description: "Low Tier 4" },
    { tier: "HT5", points: "2", description: "High Tier 5" },
    { tier: "LT5", points: "1", description: "Low Tier 5" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation search={search} onSearchChange={setSearch} />
      
      <main className="flex-1 container mx-auto px-4 py-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto space-y-12"
        >
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-display font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent mb-4">
              Rank & Tier Information
            </h1>
            <p className="text-muted-foreground text-lg">
              Learn how points are calculated and what titles you can achieve on MelonTiers.
            </p>
          </div>

          <section className="space-y-6">
            <div className="flex items-center gap-3 text-2xl font-bold text-white">
              <Star className="text-primary w-6 h-6" />
              <h2>Rank Titles</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {rankTitles.map((rank) => (
                <div key={rank.title} className="bg-card/40 border border-white/10 rounded-xl p-6 flex justify-between items-center">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">Title</p>
                    <h3 className={`text-xl font-bold ${rank.color}`}>{rank.title}</h3>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">Points Req.</p>
                    <p className="text-xl font-mono text-white">{rank.points}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-3 text-2xl font-bold text-white">
              <Trophy className="text-primary w-6 h-6" />
              <h2>Tier Point Rewards</h2>
            </div>
            <div className="bg-card/40 border border-white/10 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/5">
                    <th className="p-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Tier</th>
                    <th className="p-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Description</th>
                    <th className="p-4 text-xs font-bold uppercase tracking-widest text-muted-foreground text-right">Points Given</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {tierPoints.map((tp) => (
                    <tr key={tp.tier} className="hover:bg-white/5 transition-colors">
                      <td className="p-4 font-bold text-primary">{tp.tier}</td>
                      <td className="p-4 text-muted-foreground">{tp.description}</td>
                      <td className="p-4 text-right font-mono text-white">{tp.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="bg-primary/10 border border-primary/20 rounded-xl p-6 flex gap-4 items-start">
            <InfoIcon className="text-primary shrink-0 w-6 h-6" />
            <p className="text-sm text-muted-foreground leading-relaxed">
              Points are cumulative across all game modes. Your global rank title is determined by your total point score. Each tier you achieve in a specific category grants you a set amount of points.
            </p>
          </div>
        </motion.div>
      </main>

      <footer className="border-t border-white/5 bg-background/50 backdrop-blur-sm py-8 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            &copy; 2024 MelonTiers. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
