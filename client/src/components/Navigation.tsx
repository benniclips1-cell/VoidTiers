import { Link, useLocation } from "wouter";
import { Search, Trophy, Menu, Github, MessageSquare } from "lucide-react";
import { SiDiscord } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function Navigation({ search, onSearchChange }: { search: string, onSearchChange: (val: string) => void }) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/rankings", label: "Rankings" },
    { href: "/partners", label: "Partners" },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-lg">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-lg overflow-hidden group-hover:scale-105 transition-transform duration-300">
              <img src="/assets/logo.png" alt="MelonTiers Logo" className="w-full h-full object-cover" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-white uppercase italic">
              MELON<span className="text-primary">TIERS</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  location === link.href ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Search & Actions */}
          <div className="hidden md:flex items-center gap-4">
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground" />
              <Input
                placeholder="Search player..."
                className="pl-11 bg-secondary/50 border-white/10 focus:border-primary/50 focus:ring-primary/20 h-11 text-base transition-all"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 border-l border-white/10 pl-4">
              <Button asChild variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-white">
                <a href="https://discord.gg/H7wZaUAP3T" target="_blank" rel="noopener noreferrer">
                  <SiDiscord className="w-6 h-6" />
                </a>
              </Button>
              <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-white">
                <MessageSquare className="w-6 h-6" />
              </Button>
              <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-white">
                <Github className="w-6 h-6" />
              </Button>
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden text-muted-foreground"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <Menu className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-b border-border/40 bg-card overflow-hidden"
          >
            <div className="p-4 flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-foreground hover:text-primary"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search player..."
                  className="pl-9 bg-secondary/50 border-white/10"
                  value={search}
                  onChange={(e) => onSearchChange(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-4 pt-2">
                <a href="https://discord.gg/H7wZaUAP3T" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                  <SiDiscord className="w-5 h-5" />
                </a>
                <MessageSquare className="w-5 h-5 text-muted-foreground" />
                <Github className="w-5 h-5 text-muted-foreground" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
