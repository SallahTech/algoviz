"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Crown, Zap } from "lucide-react";
import { useFeatureFlags } from "@/lib/store/featureFlags";

const features = {
  free: [
    "Basic pathfinding algorithms (A*, BFS, DFS, Dijkstra)",
    "Interactive grid visualization",
    "Real-time algorithm animation",
    "Basic performance metrics",
    "Keyboard shortcuts",
  ],
  premium: [
    "Everything in Free",
    "Custom scenarios (image upload, save/load)",
    "Share configurations via URL",
    "Preset challenges",
    "Educational mode with step-by-step explanations",
    "Code view and complexity analysis",
    "Quiz mode for learning",
    "Advanced algorithms (Bidirectional, JPS, Theta*, D* Lite)",
    "Weighted graphs with terrain types",
    "Export as MP4 video",
    "PDF reports generation",
    "Code snippet export",
    "Shareable embeds",
    "Priority support",
  ],
};

export default function PricingPage() {
  const { setPremium } = useFeatureFlags();

  const handleUpgrade = () => {
    // In production, this would redirect to Stripe checkout
    // For now, enable premium mode for testing
    setPremium(true);
    window.location.href = "/visualizer";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-xl bg-white/5">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold">
            AlgoViz
          </Link>
          <div className="flex gap-4">
            <Link href="/">
              <Button variant="ghost" className="text-white hover:bg-white/10">
                Home
              </Button>
            </Link>
            <Link href="/visualizer">
              <Button variant="ghost" className="text-white hover:bg-white/10">
                Visualizer
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 py-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white via-violet-200 to-purple-200 bg-clip-text text-transparent">
            Choose Your Plan
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto">
            Unlock advanced features and take your algorithm learning to the next level
          </p>
        </motion.div>
      </section>

      {/* Pricing Cards */}
      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Free Plan */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Card className="backdrop-blur-xl bg-white/5 border-white/10 h-full">
              <CardHeader>
                <CardTitle className="text-2xl text-white">Free</CardTitle>
                <div className="mt-4">
                  <span className="text-4xl font-bold text-white">$0</span>
                  <span className="text-slate-400">/month</span>
                </div>
                <CardDescription className="text-slate-300 mt-2">
                  Perfect for learning the basics
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-3">
                  {features.free.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-300">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/visualizer">
                  <Button
                    variant="outline"
                    className="w-full mt-6 text-white border-white/20 hover:bg-white/10"
                  >
                    Get Started
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>

          {/* Premium Plan */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card className="backdrop-blur-xl bg-gradient-to-br from-violet-500/20 to-purple-600/20 border-violet-500/30 h-full relative overflow-hidden">
              <div className="absolute top-4 right-4">
                <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs font-medium">
                  <Crown className="w-3 h-3" />
                  <span>Popular</span>
                </div>
              </div>
              <CardHeader>
                <CardTitle className="text-2xl text-white flex items-center gap-2">
                  <Crown className="w-6 h-6 text-yellow-500" />
                  Premium
                </CardTitle>
                <div className="mt-4">
                  <span className="text-4xl font-bold text-white">$9.99</span>
                  <span className="text-slate-300">/month</span>
                </div>
                <CardDescription className="text-slate-300 mt-2">
                  For serious learners and educators
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-3">
                  {features.premium.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-violet-400 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-300">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  onClick={handleUpgrade}
                  className="w-full mt-6 bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Upgrade to Premium
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-4xl mx-auto px-4 pb-16">
        <h2 className="text-3xl font-bold text-center mb-8">Frequently Asked Questions</h2>
        <div className="space-y-4">
          <Card className="backdrop-blur-xl bg-white/5 border-white/10">
            <CardHeader>
              <CardTitle className="text-white">Can I cancel anytime?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-300">
                Yes, you can cancel your subscription at any time. You'll continue to have access
                until the end of your billing period.
              </p>
            </CardContent>
          </Card>
          <Card className="backdrop-blur-xl bg-white/5 border-white/10">
            <CardHeader>
              <CardTitle className="text-white">Do you offer student discounts?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-300">
                Yes! Students with a valid .edu email address can get 50% off. Contact us for more
                information.
              </p>
            </CardContent>
          </Card>
          <Card className="backdrop-blur-xl bg-white/5 border-white/10">
            <CardHeader>
              <CardTitle className="text-white">What payment methods do you accept?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-300">
                We accept all major credit cards, debit cards, and PayPal through our secure
                Stripe payment processor.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}

