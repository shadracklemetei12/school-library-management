import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { 
  BookOpen, 
  Users, 
  BarChart3, 
  Lock, 
  Zap, 
  Globe, 
  ChevronRight, 
  Star,
  Quote,
  ShieldCheck,
  Search
} from "lucide-react";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { motion } from "framer-motion";

export default function Home() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [, navigate] = useLocation();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        duration: 0.8, 
        ease: [0.16, 1, 0.3, 1] as any 
      } 
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div
          animate={{ 
            scale: [1, 1.15, 1],
            rotate: [0, 90, 180, 270, 360],
            borderRadius: ["20%", "20%", "50%", "50%", "20%"]
          }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="w-16 h-16 bg-primary/20 flex items-center justify-center"
        >
          <BookOpen className="w-8 h-8 text-primary" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen selection:bg-primary/20 bg-[#fafafa] dark:bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/20 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-8 h-24 flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4 group cursor-pointer"
            onClick={() => navigate("/")}
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-premium flex items-center justify-center shadow-premium group-hover:scale-105 group-hover:rotate-3 transition-all duration-300">
              <BookOpen className="w-7 h-7 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-black tracking-tighter text-gradient leading-none">
                LibraryHub
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60">Intelligence Hub</span>
            </div>
          </motion.div>

          <div className="flex items-center gap-8">
            <div className="hidden lg:flex items-center gap-8 text-sm font-semibold text-muted-foreground">
              {["Platform", "Resources", "Analytics", "Network"].map((link) => (
                <a key={link} href="#" className="hover:text-primary transition-colors hover:translate-y-[-1px] transition-transform">{link}</a>
              ))}
            </div>
            {isAuthenticated ? (
              <div className="flex items-center gap-5">
                <div className="hidden sm:flex flex-col items-end">
                  <span className="text-[10px] font-black text-primary uppercase tracking-[0.15em]">Authenticated</span>
                  <span className="text-sm font-bold tracking-tight">{user?.name}</span>
                </div>
                <Button
                  variant="outline"
                  className="rounded-xl px-6 border-2 font-bold hover:bg-primary hover:text-white hover:border-primary transition-all shadow-soft"
                  onClick={() => navigate("/student/dashboard")}
                >
                  Dashboard
                </Button>
                <Button
                  variant="ghost"
                  className="rounded-xl font-bold hover:bg-destructive/10 hover:text-destructive"
                  onClick={logout}
                >
                  Logout
                </Button>
              </div>
            ) : (
              <Button
                className="rounded-2xl px-10 h-12 bg-gradient-premium hover:opacity-90 text-white shadow-premium font-bold tracking-tight group"
                onClick={() => window.location.href = getLoginUrl()}
              >
                Sign In
                <Zap className="ml-2 w-4 h-4 fill-current group-hover:animate-pulse" />
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-56 pb-40 overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[60%] -z-10 bg-primary/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[30%] h-[50%] -z-10 bg-indigo-500/10 blur-[120px] rounded-full" />
        
        <div className="max-w-7xl mx-auto px-8 grid lg:grid-cols-2 gap-20 items-center">
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-12"
          >
            <motion.div variants={itemVariants}>
               <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-2xl glass-card border-primary/10 text-primary text-xs font-black uppercase tracking-[0.2em]">
                <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
                University Standard 2.0
              </div>
            </motion.div>
            
            <motion.div variants={itemVariants} className="space-y-8">
              <h1 className="text-7xl lg:text-9xl font-black leading-[0.95] tracking-[-0.04em]">
                The Future of <br />
                <span className="text-gradient">Academics.</span>
              </h1>
              <p className="text-xl lg:text-2xl text-muted-foreground leading-relaxed max-w-xl font-medium tracking-tight">
                An enterprise-grade ecosystem designed for the next generation of scholars. Experience speed, beauty, and intelligence.
              </p>
            </motion.div>

            <motion.div variants={itemVariants} className="flex flex-wrap gap-6">
              <Button 
                size="lg" 
                className="rounded-3xl px-12 h-20 text-xl bg-gradient-premium hover:shadow-premium text-white shadow-premium group relative overflow-hidden"
                onClick={() => isAuthenticated ? navigate("/student/dashboard") : window.location.href = getLoginUrl()}
              >
                <span className="relative z-10 flex items-center gap-3 font-bold tracking-tight">
                  {isAuthenticated ? "Enter Workspace" : "Start Learning"}
                  <ChevronRight className="w-6 h-6 group-hover:translate-x-1.5 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
              </Button>
              <Button size="lg" variant="outline" className="rounded-3xl px-12 h-20 text-xl border-2 font-bold hover:bg-muted/50 transition-all tracking-tight">
                Explore Library
              </Button>
            </motion.div>

            <motion.div variants={itemVariants} className="flex items-center gap-10 pt-8">
              <div className="flex -space-x-5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="w-16 h-16 rounded-2xl border-4 border-[#fafafa] dark:border-background shadow-premium overflow-hidden transform hover:-translate-y-2 transition-transform duration-300">
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=learn-${i}`} alt="Scholar" className="bg-muted" />
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <div className="flex gap-1 text-yellow-500">
                  {[1, 2, 3, 4, 5].map((i) => <Star key={i} className="w-5 h-5 fill-current" />)}
                </div>
                <p className="text-sm font-bold tracking-tight text-muted-foreground">
                  Joined by <span className="text-foreground text-lg">15,000+</span> modern scholars
                </p>
              </div>
            </motion.div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] as any }}
            className="relative"
          >
            <div className="absolute inset-0 bg-primary/30 blur-[120px] rounded-full -z-10 animate-pulse" />
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-premium rounded-[3rem] blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
              <div className="relative rounded-[3rem] overflow-hidden border border-white/20 dark:border-white/5 shadow-premium">
                <img 
                  src="/images/hero.png" 
                  alt="Modern Library" 
                  className="w-full h-full object-cover aspect-[4/3] scale-105 group-hover:scale-100 transition-transform duration-1000 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60" />
                <div className="absolute bottom-10 left-10 right-10 flex justify-between items-end">
                  <div className="glass p-6 rounded-3xl border-white/10 backdrop-blur-3xl shadow-premium">
                    <h4 className="text-white text-xl font-black tracking-tight mb-1">Central Intelligence Hub</h4>
                    <p className="text-white/70 text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      Live Circulation Map
                    </p>
                  </div>
                  <div className="w-20 h-20 rounded-3xl glass border-white/20 flex items-center justify-center group-hover:rotate-12 transition-transform duration-500">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust Bar */}
      <section className="py-12 border-y border-border/50 bg-white/30 dark:bg-black/20 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-8 overflow-hidden">
          <div className="flex flex-wrap justify-between items-center gap-12 opacity-40 grayscale group-hover:grayscale-0 transition-all duration-500">
            {["Oxford", "Stanford", "MIT", "Harvard", "Cambridge"].map(uni => (
              <span key={uni} className="text-2xl font-black tracking-tighter uppercase">{uni}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-8 grid grid-cols-2 md:grid-cols-4 gap-16">
          {[
            { value: "120k+", label: "Library Assets", gradient: "text-gradient" },
            { value: "45k+", label: "Digital Scholars", gradient: "text-gradient-purple" },
            { value: "1.2M", label: "Monthly Circs", gradient: "text-gradient" },
            { value: "0ms", label: "Latency Index", gradient: "text-gradient-purple" }
          ].map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="space-y-4"
            >
              <h3 className={`text-6xl font-black tracking-tighter ${stat.gradient}`}>{stat.value}</h3>
              <div className="h-1 w-12 bg-primary/20 rounded-full" />
              <p className="text-xs font-black text-muted-foreground uppercase tracking-[0.25em]">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Showcase */}
      <section className="py-40 relative">
        <div className="max-w-7xl mx-auto px-8 space-y-40">
          <div className="text-left space-y-6 max-w-3xl">
            <h2 className="text-7xl lg:text-8xl font-black tracking-tight leading-[0.95]">
              Designed for <br />
              <span className="text-gradient">Peak Intelligence.</span>
            </h2>
            <p className="text-2xl text-muted-foreground font-medium tracking-tight leading-relaxed">
              We've stripped away the complexity of legacy systems to give you a fluid, responsive interface that empowers your work.
            </p>
          </div>

          {[
            {
              icon: Search,
              title: "Neural Search Capability",
              description: "Our proprietary indexing engine finds connections between resources before you even finish typing.",
              features: ["Multi-layer Semantic Search", "Dynamic Cross-referencing", "Contextual Results"],
              image: "/images/catalog.png",
              reverse: false,
              color: "primary"
            },
            {
              icon: Zap,
              title: "Unified Interaction Flow",
              description: "Borrow, reserve, and manage your academic pipeline with a single, frictionless gestural interface.",
              features: ["One-tap Reservations", "Smart Due-date Prediction", "Priority Queue Management"],
              image: "/images/borrowing.png",
              reverse: true,
              color: "indigo-500"
            }
          ].map((feature, i) => (
            <div key={i} className={`grid lg:grid-cols-2 gap-32 items-center ${feature.reverse ? 'lg:flex-row-reverse' : ''}`}>
              <motion.div 
                initial={{ opacity: 0, x: feature.reverse ? 50 : -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className={`space-y-10 ${feature.reverse ? 'lg:order-2' : ''}`}
              >
                <div className={`w-20 h-20 rounded-[2rem] bg-${feature.color}/10 flex items-center justify-center shadow-soft`}>
                  <feature.icon className={`w-10 h-10 text-${feature.color}`} />
                </div>
                <h3 className="text-5xl font-black tracking-tight">{feature.title}</h3>
                <p className="text-xl text-muted-foreground font-medium leading-relaxed">
                  {feature.description}
                </p>
                <div className="grid grid-cols-1 gap-5">
                  {feature.features.map((f, idx) => (
                    <div key={idx} className="flex items-center gap-4">
                      <div className={`w-6 h-6 rounded-lg bg-${feature.color}/20 flex items-center justify-center`}>
                        <ShieldCheck className={`w-4 h-4 text-${feature.color}`} />
                      </div>
                      <span className="text-lg font-bold tracking-tight">{f}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, rotate: feature.reverse ? -2 : 2 }}
                whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                viewport={{ once: true }}
                className={`relative group ${feature.reverse ? 'lg:order-1' : ''}`}
              >
                <div className={`absolute -inset-4 bg-${feature.color}/20 blur-[60px] rounded-[4rem] group-hover:scale-110 transition-transform duration-700`} />
                <div className="relative rounded-[3rem] overflow-hidden shadow-premium border-2 border-white dark:border-white/5">
                  <img src={feature.image} alt={feature.title} className="w-full h-auto scale-105 group-hover:scale-100 transition-transform duration-1000 ease-out" />
                </div>
              </motion.div>
            </div>
          ))}
        </div>
      </section>

      {/* Grid Features */}
      <section className="bg-muted/30 py-40">
        <div className="max-w-7xl mx-auto px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
            {[
              {
                icon: Users,
                title: "Deep Collaborative Layer",
                description: "Seamlessly integrate with student profiles and department hierarchies with infinite scalability."
              },
              {
                icon: BarChart3,
                title: "Predictive Analytics",
                description: "Visualize circulation trends and inventory life-cycles with our high-resolution charting suite."
              },
              {
                icon: Lock,
                title: "Enterprise Encryption",
                description: "Military-grade OAuth 2.0 integration protecting every byte of your institutional data."
              },
              {
                icon: Globe,
                title: "Hydrated Global Edge",
                description: "Experience zero-lag interactions regardless of location with our edge-optimized frontend."
              },
              {
                icon: Quote,
                title: "Feedback Ecosystem",
                description: "Direct-to-librarian comms channel using built-in high-fidelity messaging components."
              },
              {
                icon: ShieldCheck,
                title: "Auto-Govern System",
                description: "Automated fine calculation and notification engine with customizable amnesty policies."
              }
            ].map((feature, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
                className="glass-card p-10 rounded-[2.5rem] group hover:translate-y-[-12px]"
              >
                <div className="w-16 h-16 rounded-2xl bg-white dark:bg-black/20 flex items-center justify-center mb-8 shadow-soft group-hover:bg-primary group-hover:rotate-6 transition-all duration-300">
                  <feature.icon className="w-8 h-8 text-primary group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-2xl font-black tracking-tight mb-4">{feature.title}</h3>
                <p className="text-muted-foreground font-medium leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-8 py-40">
        <div className="relative rounded-[4rem] overflow-hidden bg-gradient-premium p-20 lg:p-32 text-center shadow-premium group">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/20 rounded-full blur-[120px] -mr-32 -mt-32 animate-pulse" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-900/40 rounded-full blur-[120px] -ml-32 -mb-32" />
          
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative space-y-12"
          >
            <h2 className="text-6xl lg:text-8xl font-black text-white tracking-[-0.04em] leading-none">
              Transform your <br />
              Digital Library.
            </h2>
            <p className="text-2xl text-white/80 max-w-2xl mx-auto font-medium tracking-tight">
              Join the academic revolution. Experience the platform that defines modern learning.
            </p>
            <div className="flex flex-wrap justify-center gap-8">
              {!isAuthenticated && (
                <Button
                  size="lg"
                  className="rounded-[2rem] h-20 px-16 bg-white text-primary hover:bg-white/90 shadow-2xl transform active:scale-95 transition-all text-xl font-black tracking-tight"
                  onClick={() => window.location.href = getLoginUrl()}
                >
                  Join LibraryHub
                </Button>
              )}
              <Button
                size="lg"
                variant="outline"
                className="rounded-[2rem] h-20 px-16 text-white border-white/30 hover:bg-white/10 text-xl font-bold tracking-tight backdrop-blur-xl"
              >
                Request Demo
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white dark:bg-background py-32 border-t border-border/50">
        <div className="max-w-7xl mx-auto px-8">
          <div className="grid md:grid-cols-4 gap-20 mb-32">
            <div className="space-y-8 col-span-1 md:col-span-1">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-premium flex items-center justify-center shadow-premium">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <span className="text-2xl font-black text-gradient tracking-tighter">LibraryHub</span>
              </div>
              <p className="text-muted-foreground font-medium leading-relaxed">
                The definitive operating system for academic institutions and modern scholars.
              </p>
              <div className="flex gap-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-10 h-10 rounded-xl bg-muted/50 hover:bg-primary/10 hover:text-primary transition-all cursor-pointer flex items-center justify-center" />
                ))}
              </div>
            </div>
            
            {[
              { title: "Ecosystem", links: ["Library Hub", "Scholar Suite", "Librarian Pro", "Admin Console"] },
              { title: "Identity", links: ["Brand Assets", "Careers", "Security", "Vision"] },
              { title: "Exchange", links: ["Marketplace", "Documentation", "API Docs", "Changelog"] }
            ].map((col, i) => (
              <div key={i} className="space-y-8">
                <h4 className="font-black uppercase tracking-[0.25em] text-[10px] text-muted-foreground/60">{col.title}</h4>
                <ul className="space-y-5">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-lg font-bold tracking-tight text-foreground/70 hover:text-primary transition-colors">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="pt-12 border-t border-border/50 flex flex-col lg:flex-row justify-between items-center gap-10">
            <div className="flex items-center gap-6 text-sm font-bold text-muted-foreground tracking-tight">
              <span>&copy; 2026 LibraryHub Labs.</span>
              <span className="w-1 h-1 rounded-full bg-border" />
              <a href="#" className="hover:text-primary transition-colors">Privacy Paradigm</a>
              <span className="w-1 h-1 rounded-full bg-border" />
              <a href="#" className="hover:text-primary transition-colors">Operational Terms</a>
            </div>
            <div className="flex items-center gap-4 px-6 py-2 rounded-full glass border-primary/10">
               <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              <span className="text-[10px] font-black uppercase tracking-widest text-foreground/60">System Operational: 99.998% Uptime</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
