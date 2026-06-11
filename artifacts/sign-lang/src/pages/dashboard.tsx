import { motion } from "framer-motion";
import { Link } from "wouter";
import {
  useGetAnalyticsSummary,
  useListPredictions,
  getGetAnalyticsSummaryQueryKey,
  getListPredictionsQueryKey,
} from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, Hand, Target, Clock, TrendingUp, Radio, ArrowRight } from "lucide-react";

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  loading,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  sub?: string;
  loading?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card p-6"
    >
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-muted-foreground font-medium">{label}</p>
        <Icon className="h-5 w-5 text-primary" />
      </div>
      {loading ? (
        <Skeleton className="h-8 w-24" />
      ) : (
        <>
          <p className="text-3xl font-bold text-foreground">{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
        </>
      )}
    </motion.div>
  );
}

export default function Dashboard() {
  const { data: summary, isLoading: summaryLoading } = useGetAnalyticsSummary({
    query: { queryKey: getGetAnalyticsSummaryQueryKey() },
  });
  const { data: predictions, isLoading: predictionsLoading } = useListPredictions(
    { limit: 6 },
    { query: { queryKey: getListPredictionsQueryKey({ limit: 6 }) } }
  );

  const recent = predictions?.predictions ?? [];

  return (
    <Layout>
      <div className="p-8 max-w-5xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Your sign language detection overview</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={Activity}
            label="Total Detections"
            value={summary?.totalPredictions ?? 0}
            loading={summaryLoading}
          />
          <StatCard
            icon={Hand}
            label="Unique Gestures"
            value={summary?.uniqueGestures ?? 0}
            loading={summaryLoading}
          />
          <StatCard
            icon={Target}
            label="Avg Confidence"
            value={summary ? `${(summary.avgConfidence * 100).toFixed(0)}%` : "—"}
            loading={summaryLoading}
          />
          <StatCard
            icon={Clock}
            label="Today"
            value={summary?.todayCount ?? 0}
            sub="detections"
            loading={summaryLoading}
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-border bg-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Recent Detections
              </h2>
              <Link href="/history">
                <Button variant="ghost" size="sm" className="text-primary text-xs gap-1">
                  View all <ArrowRight className="h-3 w-3" />
                </Button>
              </Link>
            </div>

            {predictionsLoading ? (
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : recent.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Hand className="h-8 w-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">No detections yet. Start detecting!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {recent.map((p) => (
                  <div
                    key={p.id}
                    data-testid={`row-prediction-${p.id}`}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium">{p.gesture}</p>
                      <p className="text-xs text-muted-foreground">{p.text}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-mono text-primary">
                        {(p.confidence * 100).toFixed(0)}%
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(p.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-primary/20 bg-primary/5 p-6 flex flex-col items-center justify-center text-center">
            <div className="h-16 w-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
              <Radio className="h-8 w-8 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Start Detecting</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Open the live detection view to start reading sign language with your webcam.
            </p>
            <Link href="/detect">
              <Button className="gap-2 w-full" data-testid="button-go-detect">
                Launch Detection
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
