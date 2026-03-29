import { useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import LandingNavbar from "@/components/LandingNavbar";
import {
  CheckCircle2,
  Zap,
  ShieldCheck,
  TrendingUp,
  ArrowRight,
  Star,
  Quote,
  LayoutDashboard,
  BrainCircuit,
  BarChart3,
  Clock,
  ChevronDown,
  Mail,
  Twitter,
  Linkedin,
  Github,
  Facebook
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  const navigate = useNavigate();
  const targetRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start start", "end start"],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8]);

  return (
    <div className="bg-white text-slate-900 selection:bg-blue-100 font-sans">
      <LandingNavbar />

      {/* ================= HERO SECTION ================= */}
      <section ref={targetRef} className="relative min-h-screen flex items-center pt-24 overflow-hidden">
        {/* Background Decorative Elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400/10 blur-[120px] rounded-full" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-400/10 blur-[120px] rounded-full" />
        </div>

        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div style={{ opacity, scale }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs font-bold uppercase tracking-widest mb-6"
            >
              <Zap className="w-3 h-3 fill-current" />
              <span>Next-Gen Invoice Intel</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-5xl lg:text-7xl font-extrabold tracking-tight leading-[1.1]"
            >
              Master Your Spending with <br />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Autonomous AI
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg lg:text-xl text-slate-600 mt-8 max-w-xl leading-relaxed"
            >
              Stop wasting hours on manual entry. Our AI extracts data from any invoice,
              detects overcharging, and finds market savings automatically.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-wrap gap-4 mt-10"
            >
              <Button
                size="lg"
                onClick={() => navigate("/app")}
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-8 h-14 text-lg shadow-xl shadow-blue-500/20 group"
              >
                <span>Scale for Free</span>
                <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="rounded-full px-8 h-14 text-lg border-2"
              >
                Watch Demo
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex items-center gap-4 mt-8"
            >
              <div className="flex -space-x-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200" />
                ))}
              </div>
              <p className="text-sm text-slate-500 font-medium">
                Joined by <span className="text-slate-900 font-bold">2,400+</span> businesses this month
              </p>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative hidden lg:block"
          >
            {/* Main Preview Card */}
            <div className="relative z-10 bg-slate-900 rounded-[2rem] p-8 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.3)] border border-white/10">
              <div className="flex justify-between items-center mb-10">
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-widest font-bold">Total Savings</p>
                  <h3 className="text-4xl font-bold text-white mt-1">₹ 42,850.20</h3>
                </div>
                <div className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-bold border border-green-500/30">
                  +12.5% vs Prev
                </div>
              </div>

              <div className="space-y-4">
                {[
                  { label: "Amazon Cloud", amount: "₹ 12,450", trend: "up" },
                  { label: "Acme Logistics", amount: "₹ 8,900", trend: "down" },
                  { label: "Global Tech", amount: "₹ 15,200", trend: "up" },
                ].map((item, idx) => (
                  <div key={idx} className="bg-white/5 border border-white/5 rounded-2xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-600/20 flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-blue-500" />
                      </div>
                      <span className="text-white font-medium">{item.label}</span>
                    </div>
                    <span className="text-slate-300 font-mono italic">{item.amount}</span>
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-8 border-t border-white/10 flex justify-center">
                <div className="bg-blue-600/10 text-blue-400 px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 border border-blue-500/20">
                  <BrainCircuit className="w-4 h-4" />
                  AI Intelligence Active
                </div>
              </div>
            </div>

            {/* Floaties */}
            <motion.div
              animate={{ y: [0, -20, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -top-10 -right-10 z-20 bg-white shadow-2xl rounded-2xl p-4 border border-slate-100 hidden xl:block"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-bold uppercase">Invoice Verified</p>
                  <p className="text-sm font-bold">Zydus Lab - #8291</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 20, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
              className="absolute -bottom-10 -left-10 z-20 bg-white shadow-2xl rounded-2xl p-5 border border-slate-100 hidden xl:block"
            >
              <p className="text-xs text-slate-500 font-bold uppercase mb-2">Efficiency Boost</p>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-blue-600">85%</span>
                <span className="text-sm font-medium text-slate-600">Lesser manual work</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ================= TRUST SECTION ================= */}
      <section className="py-20 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-slate-400 text-sm font-bold uppercase tracking-widest mb-10">
            Trusted by modern operations teams
          </p>
          <div className="flex flex-wrap justify-center items-center gap-12 md:gap-20 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
            <div className="text-2xl font-black text-slate-900">ZEPTIA</div>
            <div className="text-2xl font-black text-slate-900">FLOW.IO</div>
            <div className="text-2xl font-black text-slate-900">LUMINA</div>
            <div className="text-2xl font-black text-slate-900">OAKCORP</div>
            <div className="text-2xl font-black text-slate-900">VERTEX</div>
          </div>
        </div>
      </section>

      {/* ================= FEATURES SECTION ================= */}
      <section id="features" className="py-32 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-blue-600 font-bold uppercase tracking-widest text-xs mb-3">Enterprise Features</h2>
            <h3 className="text-4xl lg:text-5xl font-extrabold mb-6 leading-tight">Everything you need to eliminate finance friction</h3>
            <p className="text-lg text-slate-600">The most powerful suite of invoice automation tools ever built, designed for modern finance departments.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={<BrainCircuit className="w-8 h-8 text-blue-600" />}
              title="AI OCR Extraction"
              desc="Deep-learning models extract data from any format—PDF, JPG, or handwritten—with 99.9% accuracy."
            />
            <FeatureCard
              icon={<TrendingUp className="w-8 h-8 text-indigo-600" />}
              title="Market Benchmarking"
              desc="We compare your invoice prices against market rates to reveal if you're overpaying for supplies."
            />
            <FeatureCard
              icon={<ShieldCheck className="w-8 h-8 text-green-600" />}
              title="Fraud & Error Detection"
              desc="Automatically catch duplicate invoices, calculation errors, or suspicious vendor behavior."
            />
            <FeatureCard
              icon={<BarChart3 className="w-8 h-8 text-purple-600" />}
              title="Predictive Analytics"
              desc="Forecast next month's spending based on historical trends and recurring subscription analysis."
            />
            <FeatureCard
              icon={<CheckCircle2 className="w-8 h-8 text-teal-600" />}
              title="n8n & Zapier Hooks"
              desc="Seamlessly connect your data to 4,000+ apps. Automate your entire accounting workflow."
            />
            <FeatureCard
              icon={<LayoutDashboard className="w-8 h-8 text-rose-600" />}
              title="Multi-Org Sync"
              desc="Manage multiple business entities or departments from a single ultra-unified command center."
            />
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section id="how-it-works" className="py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div>
              <h2 className="text-blue-600 font-bold uppercase tracking-widest text-xs mb-3">The Workflow</h2>
              <h3 className="text-4xl font-extrabold mb-8">From Chaos to Clarity in <br />four simple steps</h3>

              <div className="space-y-12">
                <StepItem
                  num="01"
                  title="Connect Sources"
                  desc="Upload files directly, sync with your email, or connect via our robust API."
                />
                <StepItem
                  num="02"
                  title="Neural Intelligence"
                  desc="Our AI instantly identifies line items, vendors, taxes, and complex payment terms."
                />
                <StepItem
                  num="03"
                  title="Policy Validation"
                  desc="We cross-reference data against your business rules and market price benchmarks."
                />
                <StepItem
                  num="04"
                  title="Instant Insight"
                  desc="Data is pushed to your ERP or dashboard, ready for one-click approval and payment."
                />
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-[3rem] blur-3xl opacity-10" />
              <div className="relative bg-white border border-slate-100 rounded-[3rem] p-10 shadow-2xl overflow-hidden">
                <div className="absolute top-0 right-0 p-8">
                  <Zap className="w-12 h-12 text-blue-100" />
                </div>
                <div className="flex flex-col items-center py-20 text-center">
                  <div className="w-24 h-24 rounded-full bg-blue-50 flex items-center justify-center mb-6">
                    <BrainCircuit className="w-10 h-10 text-blue-600" />
                  </div>
                  <h4 className="text-2xl font-bold mb-4">Autonomous Extractor</h4>
                  <p className="text-slate-500 mb-8 max-w-sm">Watching AI identify fields in real-time. No mapping required for new formats.</p>
                  <Button variant="outline" className="rounded-full shadow-sm">View Implementation</Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SAVINGS CALCULATOR ================= */}
      <section className="py-32 bg-slate-900 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-blue-600/10 blur-[120px] rounded-full -z-0" />

        <div className="max-w-7xl mx-auto px-6 relative z-10 grid lg:grid-cols-2 gap-20 items-center">
          <div>
            <h3 className="text-4xl font-extrabold mb-6 leading-tight">Quantify your impact</h3>
            <p className="text-slate-400 text-lg mb-10 leading-relaxed">
              Manual processing costs the average business ₹150+ per invoice.
              Our automation pulls that down to under ₹10. Calculate your massive ROI.
            </p>

            <div className="grid grid-cols-2 gap-6">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <Clock className="text-blue-400 mb-3" />
                <h5 className="text-2xl font-bold">2,400+</h5>
                <p className="text-xs text-slate-400 uppercase tracking-widest mt-1">Hours saved / yr</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <TrendingUp className="text-green-400 mb-3" />
                <h5 className="text-2xl font-bold">94%</h5>
                <p className="text-xs text-slate-400 uppercase tracking-widest mt-1">Error reduction</p>
              </div>
            </div>
          </div>

          <SavingsCalculator />
        </div>
      </section>

      {/* ================= TESTIMONIALS ================= */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h3 className="text-4xl font-extrabold mb-4">Loved by Finance Leaders</h3>
            <div className="flex justify-center gap-1">
              {[1, 2, 3, 4, 5].map((i) => <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />)}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <TestimonialCard
              quote="InvoiceHub transformed our AP department. We went from 5 full-time staff to 1, while processing 3x the volume."
              author="Sarah Jenkins"
              role="CFO, Zeptia Global"
            />
            <TestimonialCard
              quote="The price benchmarking tool alone saved us ₹2 Lakhs in the first month by identifying vendor overcharges."
              author="Rahul Sharma"
              role="Procurement Lead, Lumina"
            />
            <TestimonialCard
              quote="Finally an AI that actually works. The accuracy of OCR for our handwritten vendors is simply mindblowing."
              author="Mark Thompson"
              role="Operations Director, Flow.io"
            />
          </div>
        </div>
      </section>

      {/* ================= PRICING SECTION ================= */}
      <section id="pricing" className="py-32 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h3 className="text-4xl font-extrabold mb-6">Designed for scale</h3>
            <p className="text-slate-600">Start for free today. Upgrade as your business grows. No hidden fees.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 items-stretch">
            <PricingCard
              tier="Starter"
              price="0"
              desc="Perfect for individuals and side hustles."
              features={["50 Invoices / mo", "Basic AI Extraction", "Email Support", "CSV Export"]}
              buttonText="Start for Free"
            />
            <PricingCard
              tier="Professional"
              price="2,499"
              desc="The sweet spot for growing companies."
              features={["500 Invoices / mo", "Price Benchmarking", "Priority Support", "API Access", "Market Insights"]}
              buttonText="Go Professional"
              hot
            />
            <PricingCard
              tier="Enterprise"
              price="Custom"
              desc="Unlimited power for global operations."
              features={["Unlimited Volume", "Dedicated Account Manager", "SSO & Audit Logs", "On-Prem Options", "Custom AI Models"]}
              buttonText="Contact Sales"
            />
          </div>
        </div>
      </section>

      {/* ================= FINAL CTA ================= */}
      <section className="py-32">
        <div className="max-w-5xl mx-auto px-6">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[3rem] p-12 lg:p-24 text-center text-white relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 p-12 opacity-10">
              <BrainCircuit className="w-64 h-64" />
            </div>

            <h3 className="text-4xl lg:text-6xl font-extrabold mb-8 relative z-10 leading-tight">Ready to reclaim <br /> your finance time?</h3>
            <p className="text-xl text-blue-100 mb-12 relative z-10 max-w-2xl mx-auto">
              Join thousands of businesses who have automated their financial future with InvoiceHub.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-4 relative z-10">
              <Button
                size="lg"
                onClick={() => navigate("/app")}
                className="bg-white text-blue-600 hover:bg-slate-50 h-16 px-10 text-xl font-bold rounded-full transition-transform active:scale-95"
              >
                Sign Up Now
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="bg-transparent border-white/20 hover:bg-white/10 text-white h-16 px-10 text-xl font-bold rounded-full"
              >
                Schedule Consultation
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="bg-white border-t border-slate-100 pt-20 pb-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12 mb-20">
            <div className="col-span-2 lg:col-span-2">
              <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-6">
                InvoiceHub
              </div>
              <p className="text-slate-500 max-w-xs leading-relaxed">
                Autonomous invoice intelligence designed for the modern finance movement.
              </p>
              <div className="flex gap-4 mt-8">
                <SocialLink icon={<Twitter className="w-5 h-5" />} />
                <SocialLink icon={<Linkedin className="w-5 h-5" />} />
                <SocialLink icon={<Github className="w-5 h-5" />} />
              </div>
            </div>

            <div>
              <h5 className="font-bold text-slate-900 mb-6 uppercase tracking-widest text-[10px]">Product</h5>
              <ul className="space-y-4">
                <FooterLink text="Extraction OCR" />
                <FooterLink text="Price Comparison" />
                <FooterLink text="Cloud Sync" />
                <FooterLink text="n8n Hub" />
              </ul>
            </div>

            <div>
              <h5 className="font-bold text-slate-900 mb-6 uppercase tracking-widest text-[10px]">Company</h5>
              <ul className="space-y-4">
                <FooterLink text="About" />
                <FooterLink text="Careers" />
                <FooterLink text="Privacy" />
                <FooterLink text="Legal" />
              </ul>
            </div>

            <div>
              <h5 className="font-bold text-slate-900 mb-6 uppercase tracking-widest text-[10px]">Support</h5>
              <ul className="space-y-4">
                <FooterLink text="Docs" />
                <FooterLink text="Help Center" />
                <FooterLink text="Contact" />
                <FooterLink text="Status" />
              </ul>
            </div>
          </div>

          <div className="pt-10 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-sm text-slate-400">© 2026 Invoice Hub Pro Inc. Built for the future of finance.</p>
            <div className="flex gap-8">
              <p className="text-sm text-slate-400 hover:text-slate-900 cursor-pointer">Security</p>
              <p className="text-sm text-slate-400 hover:text-slate-900 cursor-pointer">GDPR</p>
              <p className="text-sm text-slate-400 hover:text-slate-900 cursor-pointer">Sitemap</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ================= SUB COMPONENTS ================= */

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <motion.div
      whileHover={{ y: -8 }}
      className="bg-white p-10 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300"
    >
      <div className="mb-6">{icon}</div>
      <h4 className="text-xl font-bold mb-4">{title}</h4>
      <p className="text-slate-600 leading-relaxed">{desc}</p>
    </motion.div>
  );
}

function StepItem({ num, title, desc }: { num: string; title: string; desc: string }) {
  return (
    <div className="flex gap-6 items-start group">
      <div className="text-blue-600 text-lg font-black font-mono pt-1 group-hover:scale-110 transition-transform">{num}</div>
      <div>
        <h4 className="font-bold text-xl mb-2">{title}</h4>
        <p className="text-slate-500 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

function TestimonialCard({ quote, author, role }: { quote: string; author: string; role: string }) {
  return (
    <div className="bg-white p-10 rounded-[2rem] border border-slate-100 relative group">
      <div className="absolute top-0 right-0 p-8 opacity-5">
        <Quote className="w-12 h-12" />
      </div>
      <p className="text-slate-700 italic mb-8 relative z-10 leading-relaxed font-medium">"{quote}"</p>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-slate-100" />
        <div>
          <p className="font-bold text-slate-900">{author}</p>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">{role}</p>
        </div>
      </div>
    </div>
  );
}

function PricingCard({ tier, price, desc, features, buttonText, hot }: {
  tier: string; price: string; desc: string; features: string[]; buttonText: string; hot?: boolean
}) {
  return (
    <div className={`p-10 rounded-[2.5rem] border ${hot ? 'bg-slate-900 text-white border-blue-600 ring-4 ring-blue-600/10' : 'bg-white text-slate-900 border-slate-100'} flex flex-col relative`}>
      {hot && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-blue-600 text-white text-[10px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-full ring-4 ring-white">
          Most Popular
        </div>
      )}
      <h4 className="text-xl font-bold mb-2">{tier}</h4>
      <p className={`${hot ? 'text-slate-400' : 'text-slate-500'} text-sm mb-10`}>{desc}</p>

      <div className="mb-10 flex items-baseline gap-1">
        <span className="text-sm font-bold opacity-50">₹</span>
        <span className="text-5xl font-black">{price}</span>
        {price !== "Custom" && <span className="text-sm font-bold opacity-50">/mo</span>}
      </div>

      <div className="space-y-4 mb-12 flex-1">
        {features.map((f, i) => (
          <div key={i} className="flex items-center gap-3">
            <CheckCircle2 className={`w-5 h-5 ${hot ? 'text-blue-400' : 'text-blue-600'}`} />
            <span className="text-sm font-medium">{f}</span>
          </div>
        ))}
      </div>

      <Button
        className={`rounded-full h-14 text-lg font-bold w-full ${hot ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-xl shadow-blue-500/20' : 'bg-slate-100 hover:bg-slate-200 text-slate-900 shadow-none'}`}
      >
        {buttonText}
      </Button>
    </div>
  );
}

function SavingsCalculator() {
  const [invoices, setInvoices] = useState(100);
  const costPerInvoice = 150;
  const automatedCost = 8;
  const savings = invoices * (costPerInvoice - automatedCost) * 12;

  return (
    <div className="bg-white rounded-[3rem] p-10 text-slate-900 shadow-2xl relative">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h4 className="text-xl font-black">ROI Explorer</h4>
          <p className="text-xs text-slate-400 uppercase tracking-widest font-bold mt-1">Estimating annual savings</p>
        </div>
        <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center">
          <TrendingUp className="text-blue-600" />
        </div>
      </div>

      <div className="space-y-12">
        <div className="space-y-4">
          <div className="flex justify-between font-bold">
            <span>Invoices / Month</span>
            <span className="text-blue-600">{invoices}</span>
          </div>
          <input
            type="range"
            min="10"
            max="2000"
            step="10"
            value={invoices}
            onChange={(e) => setInvoices(parseInt(e.target.value))}
            className="w-full accent-blue-600 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        <div className="bg-blue-600 rounded-[2rem] p-8 text-white">
          <p className="text-xs text-blue-200 uppercase tracking-widest font-black mb-1">Total Potential Savings</p>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black">₹{savings.toLocaleString()}</span>
            <span className="text-sm font-medium opacity-70">/ year</span>
          </div>
          <p className="text-[10px] text-blue-200 mt-4 leading-relaxed font-bold italic">
            *Based on average Indian enterprise processing benchmarks.
          </p>
        </div>

        <Button className="w-full rounded-2xl h-14 bg-slate-900 hover:bg-slate-800 text-white font-bold group">
          Build My Savings Plan
          <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Button>
      </div>
    </div>
  );
}

function FooterLink({ text }: { text: string }) {
  return (
    <li>
      <a href="#" className="text-slate-500 hover:text-blue-600 transition-colors text-sm font-medium">
        {text}
      </a>
    </li>
  );
}

function SocialLink({ icon }: { icon: React.ReactNode }) {
  return (
    <a href="#" className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:border-blue-600 hover:bg-blue-50 transition-all">
      {icon}
    </a>
  );
}

