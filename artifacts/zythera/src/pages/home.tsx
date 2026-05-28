import { motion } from "framer-motion";
import { type Variants } from "framer-motion";
import { Link } from "wouter";
import { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  ShieldCheck,
  Zap,
  TrendingUp,
  DollarSign,
  Brain,
  CheckCircle2,
} from "lucide-react";
import { HotelDataModal } from "@/components/HotelDataModal";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.5,
      ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number],
    },
  }),
};

const inView: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] },
  },
};

export default function Home() {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Nav */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 md:px-10 py-3 bg-white/85 backdrop-blur-md border-b border-border shadow-sm">
        <div className="flex items-center gap-2.5">
          <img
            src="/zythera-logo.png"
            alt="Zythera Core AI"
            className="w-9 h-9 rounded-xl object-cover shadow-sm"
            width={36}
            height={36}
          />
          <span className="text-base font-bold tracking-wide">ZYTHERA</span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard"
            className="hidden sm:block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-2 rounded-lg hover:bg-secondary"
          >
            Sign In
          </Link>
          <Link
            href="/chat"
            className="text-sm font-semibold bg-primary text-primary-foreground px-4 py-2.5 rounded-xl hover:bg-primary/90 transition-all shadow-sm min-h-[40px] flex items-center"
            data-testid="nav-cta"
          >
            Start Free
          </Link>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative pt-32 pb-24 px-4 flex flex-col items-center text-center overflow-hidden">
          <div
            className="absolute inset-0 pointer-events-none"
            aria-hidden="true"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-gradient-to-b from-primary/8 via-primary/3 to-transparent rounded-full blur-3xl" />
          </div>

          <motion.div
            initial="hidden"
            animate="visible"
            className="relative z-10 max-w-4xl w-full"
          >
            <motion.div
              custom={0}
              variants={fadeUp}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/25 bg-primary/8 text-primary text-xs font-semibold mb-7 uppercase tracking-widest"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              Zythera Core AI — Now Live
            </motion.div>

            <motion.h1
              custom={1}
              variants={fadeUp}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-5 leading-[1.1]"
            >
              AI Financial Intelligence{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-pink-500 to-rose-400">
                For Modern Hotels
              </span>
            </motion.h1>

            <motion.p
              custom={2}
              variants={fadeUp}
              className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed"
            >
              The intelligent financial command center for boutique hotels. Enter
              your hotel data once — get personalized revenue insights, cost
              reduction strategies, and pricing intelligence on demand.
            </motion.p>

            <motion.div
              custom={3}
              variants={fadeUp}
              className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3"
            >
              <Link
                href="/chat"
                className="group flex items-center justify-center gap-2 text-base font-semibold bg-primary text-primary-foreground px-7 py-4 rounded-2xl hover:bg-primary/90 transition-all shadow-md hover:shadow-lg min-h-[52px]"
                data-testid="hero-cta-chat"
              >
                Start AI Analysis
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <button
                onClick={() => setShowModal(true)}
                className="text-base font-semibold border border-border bg-white hover:bg-secondary px-7 py-4 rounded-2xl transition-all shadow-sm hover:shadow min-h-[52px]"
                data-testid="hero-cta-data"
              >
                Enter Hotel Data
              </button>
            </motion.div>

            <motion.div
              custom={4}
              variants={fadeUp}
              className="flex flex-wrap items-center justify-center gap-4 mt-8 text-sm text-muted-foreground"
            >
              {["No credit card required", "Setup in 2 minutes", "Personalized insights"].map((t) => (
                <span key={t} className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                  {t}
                </span>
              ))}
            </motion.div>
          </motion.div>
        </section>

        {/* Features */}
        <section className="py-20 px-4 bg-white border-t border-border">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              variants={inView}
              className="text-center mb-12"
            >
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">
                Everything your hotel needs to{" "}
                <span className="text-primary">maximize profit</span>
              </h2>
              <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto">
                Purpose-built AI for hospitality finance — not a generic chatbot repurposed for hotels.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
              {[
                {
                  icon: <BarChart3 className="w-6 h-6 text-primary" />,
                  title: "Revenue Optimization",
                  desc: "Dynamic pricing strategies based on your occupancy data, market conditions, and seasonal patterns.",
                },
                {
                  icon: <ShieldCheck className="w-6 h-6 text-primary" />,
                  title: "Cost Intelligence",
                  desc: "Identify systemic inefficiencies in staffing, procurement, and operations with AI-guided analysis.",
                },
                {
                  icon: <Zap className="w-6 h-6 text-primary" />,
                  title: "Instant Insights",
                  desc: "Stop waiting for end-of-month reports. Get actionable financial intelligence the moment you need it.",
                },
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-40px" }}
                  variants={inView}
                  style={{ transitionDelay: `${i * 80}ms` }}
                  className="p-6 bg-background border border-border rounded-2xl hover:border-primary/30 hover:shadow-md transition-all group"
                >
                  <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/15 transition-colors">
                    {feature.icon}
                  </div>
                  <h3 className="text-base font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-20 px-4 bg-gradient-to-b from-accent/30 to-background border-t border-border">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              variants={inView}
              className="text-center mb-12"
            >
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">How it works</h2>
              <p className="text-muted-foreground text-base md:text-lg">
                From data entry to personalized AI insights in under a minute.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              {[
                {
                  step: "01",
                  icon: <img src="/zythera-logo.png" alt="" className="w-6 h-6 rounded-md object-cover" />,
                  title: "Enter your hotel data",
                  desc: "Input your monthly revenue, room count, occupancy rate, ADR, and operating costs.",
                },
                {
                  step: "02",
                  icon: <Brain className="w-6 h-6 text-primary" />,
                  title: "Ask AI questions",
                  desc: "Chat naturally about your finances — pricing strategy, cost reduction, profitability gaps.",
                },
                {
                  step: "03",
                  icon: <TrendingUp className="w-6 h-6 text-primary" />,
                  title: "Get personalized insights",
                  desc: "Receive specific, data-driven recommendations based on your actual hotel numbers.",
                },
              ].map((step, i) => (
                <motion.div
                  key={i}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-40px" }}
                  variants={inView}
                  style={{ transitionDelay: `${i * 100}ms` }}
                  className="flex flex-col items-center text-center"
                >
                  <div className="relative mb-5">
                    <div className="w-14 h-14 rounded-2xl bg-white border border-border shadow-sm flex items-center justify-center">
                      {step.icon}
                    </div>
                    <span className="absolute -top-2 -right-2 text-xs font-bold font-mono text-primary bg-primary/10 border border-primary/20 rounded-full w-6 h-6 flex items-center justify-center">
                      {step.step}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold mb-2">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* About Hotel Industry */}
        <section className="py-20 px-4 bg-white border-t border-border">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              variants={inView}
              className="text-center mb-12"
            >
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">
                Understanding the Modern Hotel Industry
              </h2>
              <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto">
                The hospitality landscape is more complex — and more competitive — than ever.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                {
                  icon: <DollarSign className="w-5 h-5 text-primary" />,
                  title: "Revenue Challenges",
                  body: "Boutique hotels face increasing pressure from OTA commission structures (typically 15–25%), seasonal demand volatility, and rising guest acquisition costs. RevPAR must be actively managed — not just monitored. Hotels that rely solely on OTA bookings often see 20–30% of gross revenue consumed by platform fees.",
                },
                {
                  icon: <TrendingUp className="w-5 h-5 text-primary" />,
                  title: "Pricing Strategies",
                  body: "Static rack rates leave significant revenue on the table. Dynamic pricing — adjusting rates based on occupancy, local events, competitor pricing, and lead time — can increase RevPAR by 12–18% without additional marketing spend. Rate parity management across channels is equally critical.",
                },
                {
                  icon: <ShieldCheck className="w-5 h-5 text-primary" />,
                  title: "Cost Management",
                  body: "Labor typically represents 35–40% of hotel revenue. Optimizing staffing models around demand patterns, cross-training teams, and renegotiating supplier contracts are the highest-leverage cost reduction levers. F&B and utilities present additional opportunities worth 8–12% in savings.",
                },
                {
                  icon: <Brain className="w-5 h-5 text-primary" />,
                  title: "The Role of AI in Hospitality",
                  body: "AI-powered financial analysis eliminates the gap between when data is generated and when it's actionable. Instead of waiting for month-end reports, hotel owners can query their financial position at any moment and receive specific, contextual recommendations based on pattern recognition.",
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-40px" }}
                  variants={inView}
                  style={{ transitionDelay: `${i * 80}ms` }}
                  className="p-6 bg-background rounded-2xl border border-border hover:border-primary/25 hover:shadow-sm transition-all"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      {item.icon}
                    </div>
                    <h3 className="text-base font-semibold text-primary">{item.title}</h3>
                  </div>
                  <p className="text-muted-foreground text-sm leading-7">{item.body}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="py-20 px-4 bg-gradient-to-r from-primary via-rose-500 to-pink-500">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={inView}
            className="max-w-3xl mx-auto text-center"
          >
            <img
              src="/zythera-logo.png"
              alt=""
              aria-hidden="true"
              className="w-14 h-14 rounded-2xl mx-auto mb-6 object-cover shadow-lg opacity-90"
              width={56}
              height={56}
            />
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-4">
              Start Your Financial Analysis Today
            </h2>
            <p className="text-white/80 text-base md:text-lg mb-8 leading-relaxed">
              Enter your hotel data once. Ask unlimited questions. Get the clarity your business needs to grow profitably.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/chat"
                className="group flex items-center gap-2 justify-center text-base font-bold bg-white text-primary px-7 py-4 rounded-2xl hover:bg-white/90 transition-all shadow-lg min-h-[52px]"
                data-testid="footer-cta-chat"
              >
                Start AI Analysis
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/dashboard"
                className="flex items-center gap-2 justify-center text-base font-semibold border border-white/30 text-white px-7 py-4 rounded-2xl hover:bg-white/10 transition-all min-h-[52px]"
                data-testid="footer-cta-dashboard"
              >
                View Dashboard
              </Link>
            </div>
          </motion.div>
        </section>

        <footer className="py-7 px-4 bg-white border-t border-border text-center text-sm text-muted-foreground">
          &copy; 2026 Zythera Core AI. Built for hotel owners who take their finances seriously.
        </footer>
      </main>

      <HotelDataModal open={showModal} onClose={() => setShowModal(false)} />
    </div>
  );
}
