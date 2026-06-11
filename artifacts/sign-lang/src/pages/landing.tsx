import { Link } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Cpu, Hand, Zap, Globe, Volume2, BarChart2, ArrowRight, Shield } from "lucide-react";

const features = [
  {
    icon: Hand,
    title: "Real-Time Detection",
    description: "MediaPipe-powered hand tracking detects ASL gestures instantly from your webcam with sub-100ms latency.",
  },
  {
    icon: Zap,
    title: "AI Classification",
    description: "Neural network gesture classification with confidence scoring tells you exactly how well each sign was read.",
  },
  {
    icon: Volume2,
    title: "Text to Speech",
    description: "Every detected gesture is spoken aloud in real time using the Web Speech API, no extensions required.",
  },
  {
    icon: Globe,
    title: "Multi-Language",
    description: "Translate recognized signs to multiple languages with adjustable voice speed and language settings.",
  },
  {
    icon: BarChart2,
    title: "Learning Analytics",
    description: "Track your gesture accuracy over time with confidence trends, daily counts, and usage breakdowns.",
  },
  {
    icon: Shield,
    title: "Private by Design",
    description: "All processing happens in your browser. Your webcam feed never leaves your device.",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Cpu className="h-6 w-6 text-primary" />
          <span className="font-bold text-lg tracking-tight">
            Sign<span className="text-primary">Bridge</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" size="sm" data-testid="link-login">Sign in</Button>
          </Link>
          <Link href="/register">
            <Button size="sm" data-testid="link-register">Get Started</Button>
          </Link>
        </div>
      </header>

      <section className="px-6 py-24 text-center max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/5 text-primary text-sm mb-6">
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            Powered by MediaPipe AI
          </div>

          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Sign Language<br />
            <span className="text-primary">Decoded in Real Time</span>
          </h1>

          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
            Point your webcam at your hands. SignBridge detects ASL gestures instantly,
            translates them to text, and speaks them aloud — no hardware required.
          </p>

          <div className="flex items-center justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="gap-2" data-testid="button-get-started">
                Start Detecting
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" data-testid="button-demo">
                Try Demo Account
              </Button>
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="mt-16 rounded-2xl border border-border bg-card p-8 text-left"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="h-3 w-3 rounded-full bg-destructive" />
            <div className="h-3 w-3 rounded-full bg-yellow-500" />
            <div className="h-3 w-3 rounded-full bg-primary" />
            <span className="ml-2 text-xs text-muted-foreground font-mono">signbridge — detect</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="aspect-video rounded-lg bg-muted flex items-center justify-center border border-border">
              <div className="text-center">
                <Hand className="h-12 w-12 text-primary mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Webcam Feed</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                <p className="text-xs text-muted-foreground mb-1 font-mono">DETECTED GESTURE</p>
                <p className="text-2xl font-bold text-primary font-mono">Hello</p>
              </div>
              <div className="rounded-lg border border-border bg-muted/50 p-4">
                <p className="text-xs text-muted-foreground mb-1 font-mono">CONFIDENCE</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 rounded-full bg-border">
                    <div className="h-2 rounded-full bg-primary w-[94%]" />
                  </div>
                  <span className="text-sm font-mono text-primary">94%</span>
                </div>
              </div>
              <div className="rounded-lg border border-border bg-muted/50 p-3">
                <p className="text-xs text-muted-foreground mb-1 font-mono">SENTENCE</p>
                <p className="text-sm text-foreground font-mono">Hello, how are you?</p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="px-6 py-20 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Everything you need</h2>
          <p className="text-muted-foreground">A complete ASL detection platform in your browser</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="rounded-xl border border-border bg-card p-6"
            >
              <feature.icon className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="px-6 py-20 border-t border-border text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to bridge the gap?</h2>
        <p className="text-muted-foreground mb-8">Demo credentials: demo@signlang.ai / demo1234</p>
        <Link href="/register">
          <Button size="lg" className="gap-2" data-testid="button-cta-register">
            Create free account
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </section>

      <footer className="border-t border-border px-6 py-6 text-center text-sm text-muted-foreground">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Cpu className="h-4 w-4 text-primary" />
          <span className="font-semibold text-foreground">SignBridge</span>
        </div>
        Real-time ASL detection powered by MediaPipe and Web AI
      </footer>
    </div>
  );
}
