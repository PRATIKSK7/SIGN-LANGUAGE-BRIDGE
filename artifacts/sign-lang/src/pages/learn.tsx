import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { SIGNS, LESSONS, type SignData, type Difficulty } from "@/data/signs";
import {
  Search, BookOpen, CheckCircle2, Circle, ChevronRight, Target,
  Hand, Star, Trophy, Layers,
} from "lucide-react";
import { Link } from "wouter";

const DIFFICULTY_COLOR: Record<Difficulty, string> = {
  easy: "bg-green-500/20 text-green-400 border-green-500/30",
  medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  hard: "bg-red-500/20 text-red-400 border-red-500/30",
};

const CATEGORY_LABELS: Record<string, string> = {
  greeting: "Greeting", emotion: "Emotion", action: "Action",
  object: "Object", person: "Person", basic: "Basic",
};

function useLearnedSigns() {
  const key = "signbridge_learned_signs";
  const [learned, setLearned] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
    } catch {
      return new Set();
    }
  });

  const toggle = (id: string) => {
    setLearned((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      localStorage.setItem(key, JSON.stringify([...next]));
      return next;
    });
  };
  return { learned, toggle };
}

function SignCard({ sign, isLearned, onToggle, onView }: {
  sign: SignData; isLearned: boolean;
  onToggle: () => void; onView: () => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="rounded-xl border border-border bg-card p-4 flex flex-col gap-3 hover:border-primary/30 transition-colors"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="text-4xl">{sign.emoji}</div>
        <div className="flex flex-col items-end gap-1">
          <Badge className={`text-xs border ${DIFFICULTY_COLOR[sign.difficulty]}`}>
            {sign.difficulty}
          </Badge>
          {sign.mediapipeKey && (
            <Badge variant="outline" className="text-xs border-primary/30 text-primary">
              Detectable
            </Badge>
          )}
        </div>
      </div>

      <div>
        <h3 className="font-bold text-foreground">{sign.name}</h3>
        <p className="text-xs text-muted-foreground mt-0.5">{CATEGORY_LABELS[sign.category]}</p>
        <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{sign.description}</p>
      </div>

      <div className="flex gap-2 pt-1 mt-auto">
        <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={onView}>
          View Guide
        </Button>
        <Button
          size="sm"
          variant={isLearned ? "default" : "ghost"}
          className={`gap-1 text-xs ${isLearned ? "bg-green-500/20 text-green-400 border-green-500/30 hover:bg-green-500/30" : ""}`}
          onClick={onToggle}
        >
          {isLearned ? <CheckCircle2 className="h-3 w-3" /> : <Circle className="h-3 w-3" />}
          {isLearned ? "Learned" : "Mark"}
        </Button>
      </div>
    </motion.div>
  );
}

function SignDetailDialog({ sign, isLearned, onToggle, open, onClose }: {
  sign: SignData | null; isLearned: boolean;
  onToggle: () => void; open: boolean; onClose: () => void;
}) {
  if (!sign) return null;
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-xl">
            <span className="text-4xl">{sign.emoji}</span>
            {sign.name}
            <Badge className={`ml-auto text-xs border ${DIFFICULTY_COLOR[sign.difficulty]}`}>
              {sign.difficulty}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <p className="text-muted-foreground text-sm">{sign.description}</p>

        <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-2">
          <p className="text-xs font-semibold text-foreground font-mono">HOW TO SIGN</p>
          {[
            ["Hand Position", sign.handPosition],
            ["Fingers", sign.fingerPlacement],
            ["Palm", sign.palmOrientation],
            ["Movement", sign.movement],
          ].map(([label, value]) => (
            <div key={label} className="flex gap-2 text-sm">
              <span className="text-muted-foreground w-24 flex-shrink-0">{label}:</span>
              <span className="text-foreground">{value}</span>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-foreground font-mono">COACHING TIPS</p>
          <ul className="space-y-1">
            {sign.coachingTips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                <Hand className="h-3.5 w-3.5 text-primary mt-0.5 flex-shrink-0" />
                {tip}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-foreground font-mono">COMMON MISTAKES</p>
          <ul className="space-y-1">
            {sign.commonMistakes.map((m, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className="text-red-400 mt-0.5">✗</span>{m}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex gap-2 pt-2">
          <Button
            className={`flex-1 gap-2 ${isLearned ? "bg-green-500/20 text-green-400 border-green-500/30 hover:bg-green-500/30" : ""}`}
            variant={isLearned ? "outline" : "default"}
            onClick={onToggle}
          >
            {isLearned ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
            {isLearned ? "Mark as Unlearned" : "Mark as Learned"}
          </Button>
          {sign.mediapipeKey && (
            <Link href="/practice">
              <Button variant="outline" className="gap-2">
                <Target className="h-4 w-4" />Practice
              </Button>
            </Link>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function LessonCard({ lesson, learnedIds }: {
  lesson: typeof LESSONS[0]; learnedIds: Set<string>;
}) {
  const signs = lesson.signIds.map((id) => SIGNS.find((s) => s.id === id)!).filter(Boolean);
  const learned = signs.filter((s) => learnedIds.has(s.id));
  const pct = signs.length > 0 ? Math.round((learned.length / signs.length) * 100) : 0;

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h3 className="font-bold text-foreground">{lesson.title}</h3>
          <p className="text-sm text-muted-foreground mt-1">{lesson.description}</p>
        </div>
        <div className="text-right flex-shrink-0">
          <span className="text-2xl font-bold text-primary">{pct}%</span>
          <p className="text-xs text-muted-foreground">{learned.length}/{signs.length} signs</p>
        </div>
      </div>

      <Progress value={pct} className="h-2 mb-4" />

      <div className="flex flex-wrap gap-2">
        {signs.map((sign) => (
          <div
            key={sign.id}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
              learnedIds.has(sign.id)
                ? "bg-green-500/15 border-green-500/30 text-green-400"
                : "bg-muted/50 border-border text-muted-foreground"
            }`}
          >
            <span>{sign.emoji}</span>
            <span>{sign.name}</span>
            {learnedIds.has(sign.id) && <CheckCircle2 className="h-3 w-3" />}
          </div>
        ))}
      </div>
    </div>
  );
}

const CATEGORIES = ["all", "greeting", "emotion", "action", "object", "person", "basic"] as const;
const DIFFICULTIES = ["all", "easy", "medium", "hard"] as const;

export default function Learn() {
  const { learned, toggle } = useLearnedSigns();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [difficulty, setDifficulty] = useState<string>("all");
  const [selectedSign, setSelectedSign] = useState<SignData | null>(null);

  const filtered = useMemo(() => {
    return SIGNS.filter((s) => {
      const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.description.toLowerCase().includes(search.toLowerCase());
      const matchCat = category === "all" || s.category === category;
      const matchDiff = difficulty === "all" || s.difficulty === difficulty;
      return matchSearch && matchCat && matchDiff;
    });
  }, [search, category, difficulty]);

  const completedLessons = LESSONS.filter((l) =>
    l.signIds.every((id) => learned.has(id))
  ).length;

  const totalLearnedPct = Math.round((learned.size / SIGNS.length) * 100);

  return (
    <Layout>
      <div className="p-6 max-w-6xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" />Learn Signs
          </h1>
          <p className="text-muted-foreground mt-1">Master ASL gestures with guided instructions and progress tracking</p>
        </div>

        <Tabs defaultValue="library">
          <TabsList className="mb-6">
            <TabsTrigger value="library" className="gap-2">
              <Layers className="h-4 w-4" />Library ({SIGNS.length})
            </TabsTrigger>
            <TabsTrigger value="lessons" className="gap-2">
              <Star className="h-4 w-4" />Lessons
            </TabsTrigger>
            <TabsTrigger value="progress" className="gap-2">
              <Trophy className="h-4 w-4" />My Progress
            </TabsTrigger>
          </TabsList>

          {/* ── LIBRARY TAB ── */}
          <TabsContent value="library">
            <div className="flex flex-col gap-4 mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search signs…"
                  className="pl-9"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <p className="text-xs text-muted-foreground self-center mr-1">Difficulty:</p>
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                      difficulty === d
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border text-muted-foreground hover:border-primary/40"
                    }`}
                  >
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </button>
                ))}
                <span className="border-l border-border mx-1" />
                <p className="text-xs text-muted-foreground self-center mr-1">Category:</p>
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                      category === c
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border text-muted-foreground hover:border-primary/40"
                    }`}
                  >
                    {c === "all" ? "All" : CATEGORY_LABELS[c]}
                  </button>
                ))}
              </div>

              <p className="text-xs text-muted-foreground">
                Showing {filtered.length} of {SIGNS.length} signs · {learned.size} marked as learned
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              <AnimatePresence mode="popLayout">
                {filtered.map((sign) => (
                  <SignCard
                    key={sign.id}
                    sign={sign}
                    isLearned={learned.has(sign.id)}
                    onToggle={() => toggle(sign.id)}
                    onView={() => setSelectedSign(sign)}
                  />
                ))}
              </AnimatePresence>
              {filtered.length === 0 && (
                <div className="col-span-full text-center py-12 text-muted-foreground">
                  No signs match your filters.
                </div>
              )}
            </div>
          </TabsContent>

          {/* ── LESSONS TAB ── */}
          <TabsContent value="lessons">
            <div className="space-y-4">
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm text-muted-foreground">
                Complete lessons in order to build your ASL vocabulary systematically.
                Mark signs as learned as you practice each one.
              </div>
              {LESSONS.map((lesson, i) => (
                <div key={lesson.id} className="flex gap-4 items-start">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-sm mt-1">
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <LessonCard lesson={lesson} learnedIds={learned} />
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* ── PROGRESS TAB ── */}
          <TabsContent value="progress">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              {[
                { label: "Signs Learned", value: `${learned.size}/${SIGNS.length}`, icon: CheckCircle2, color: "text-green-400" },
                { label: "Lessons Complete", value: `${completedLessons}/${LESSONS.length}`, icon: Star, color: "text-yellow-400" },
                { label: "Overall Progress", value: `${totalLearnedPct}%`, icon: Trophy, color: "text-primary" },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="rounded-xl border border-border bg-card p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className={`h-4 w-4 ${color}`} />
                    <p className="text-xs text-muted-foreground font-mono">{label.toUpperCase()}</p>
                  </div>
                  <p className={`text-2xl font-bold ${color}`}>{value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-border bg-card p-5 mb-4">
              <p className="text-xs text-muted-foreground font-mono mb-3">OVERALL PROGRESS</p>
              <Progress value={totalLearnedPct} className="h-3 mb-2" />
              <p className="text-sm text-muted-foreground">{learned.size} of {SIGNS.length} signs mastered</p>
            </div>

            <div className="space-y-3">
              <p className="text-xs text-muted-foreground font-mono">LESSON PROGRESS</p>
              {LESSONS.map((lesson) => {
                const signs = lesson.signIds.map((id) => SIGNS.find((s) => s.id === id)!).filter(Boolean);
                const learnedCount = signs.filter((s) => learned.has(s.id)).length;
                const pct = Math.round((learnedCount / signs.length) * 100);
                return (
                  <div key={lesson.id} className="rounded-lg border border-border bg-card p-4">
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-sm font-medium">{lesson.title}</p>
                      <span className="text-xs text-muted-foreground">{learnedCount}/{signs.length}</span>
                    </div>
                    <Progress value={pct} className="h-2" />
                  </div>
                );
              })}
            </div>

            {learned.size === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-40" />
                <p>No signs learned yet. Head to the Library tab to get started!</p>
                <Link href="/practice">
                  <Button className="mt-4 gap-2">
                    <Target className="h-4 w-4" />Start Practicing
                  </Button>
                </Link>
              </div>
            )}
          </TabsContent>
        </Tabs>

        <SignDetailDialog
          sign={selectedSign}
          isLearned={selectedSign ? learned.has(selectedSign.id) : false}
          onToggle={() => selectedSign && toggle(selectedSign.id)}
          open={!!selectedSign}
          onClose={() => setSelectedSign(null)}
        />
      </div>
    </Layout>
  );
}
