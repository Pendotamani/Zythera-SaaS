import { motion } from "framer-motion";
import { Link } from "wouter";
import { ArrowRight, BarChart3, Building, ShieldCheck, Zap } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground dark selection:bg-primary/30">
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-6 backdrop-blur-md border-b border-white/5 bg-background/80">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-sm bg-primary flex items-center justify-center">
            <Building className="text-primary-foreground w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-wider uppercase text-foreground">ZYTHERA</span>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Sign In</Link>
          <Link href="/dashboard" className="text-sm font-medium bg-primary text-primary-foreground px-6 py-2.5 rounded-sm hover:bg-primary/90 transition-all shadow-[0_0_15px_rgba(212,175,55,0.3)]">
            Command Center
          </Link>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative pt-40 pb-32 px-8 flex flex-col items-center text-center overflow-hidden min-h-[90vh] justify-center">
          <div className="absolute inset-0 z-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.15),transparent_50%)]"></div>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="z-10 max-w-4xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/5 text-primary text-xs font-mono mb-8 uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
              Zythera Core AI v2.0 Live
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 leading-[1.1]">
              AI Financial Intelligence <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-yellow-200">
                For Modern Hotels
              </span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">
              The Bloomberg terminal for boutique hotels. Revenue optimization, cost reduction, and pricing strategy powered by institutional-grade AI.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/chat" className="group flex items-center gap-2 text-base font-semibold bg-primary text-primary-foreground px-8 py-4 rounded-sm hover:bg-primary/90 transition-all shadow-[0_0_30px_rgba(212,175,55,0.4)] w-full sm:w-auto justify-center">
                Start AI Analysis
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link href="/dashboard" className="text-base font-semibold border border-border bg-card hover:bg-secondary px-8 py-4 rounded-sm transition-all w-full sm:w-auto text-center">
                View Demo Dashboard
              </Link>
            </div>
          </motion.div>
        </section>

        {/* Value Prop Section */}
        <section className="py-24 px-8 border-t border-white/5 bg-card/30">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { icon: <BarChart3 className="w-8 h-8 text-primary mb-6" />, title: "Revenue Optimization", desc: "Dynamic pricing strategies based on local market conditions and historical occupancy data." },
                { icon: <ShieldCheck className="w-8 h-8 text-primary mb-6" />, title: "Cost Reduction", desc: "Identify systemic inefficiencies in overhead, staffing, and procurement instantly." },
                { icon: <Zap className="w-8 h-8 text-primary mb-6" />, title: "Real-time Intelligence", desc: "Stop waiting for end-of-month reports. Get actionable insights on demand." }
              ].map((feature, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 + 0.2, duration: 0.5 }}
                  className="p-8 border border-white/5 bg-card/50 rounded-lg backdrop-blur-sm hover:border-primary/20 transition-colors"
                >
                  {feature.icon}
                  <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
