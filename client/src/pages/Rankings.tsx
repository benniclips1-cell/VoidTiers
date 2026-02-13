import { Navigation } from "@/components/Navigation";
import { useCategories } from "@/hooks/use-categories";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useState } from "react";

// This is a mockup page to demonstrate multi-page routing
export default function Rankings() {
  const { data: categories } = useCategories();
  const [search, setSearch] = useState("");

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation search={search} onSearchChange={setSearch} />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
            Tier Definitions
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Understand the requirements and skill levels for each tier in our ranking system.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {["High Tier 1", "Low Tier 1", "High Tier 2", "Low Tier 2", "High Tier 3", "Low Tier 3"].map((tier, i) => (
            <div key={i} className="glass-card p-6 rounded-xl hover:border-primary/30 transition-colors group">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold text-foreground">{tier}</h3>
                <span className="px-2 py-1 rounded text-xs font-bold bg-secondary text-primary">
                  Top {5 * (i + 1)}%
                </span>
              </div>
              <p className="text-sm text-muted-foreground mb-6">
                Players in this tier demonstrate exceptional mechanics, game sense, and consistency across multiple gamemodes.
              </p>
              
              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Win Rate</span>
                  <span className="font-mono text-white">{(80 - i * 5)}%+</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">K/D Ratio</span>
                  <span className="font-mono text-white">{(4.5 - i * 0.5).toFixed(1)}</span>
                </div>
              </div>

              <Button className="w-full bg-secondary hover:bg-primary hover:text-primary-foreground transition-all group-hover:shadow-lg group-hover:shadow-primary/20">
                View {tier} Players <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
