import {
  useGetAnalyticsSummary,
  useGetTopGestures,
  useGetDailyAnalytics,
  useGetConfidenceTrend,
  getGetAnalyticsSummaryQueryKey,
  getGetTopGesturesQueryKey,
  getGetDailyAnalyticsQueryKey,
  getGetConfidenceTrendQueryKey,
} from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { BarChart2, TrendingUp, Activity } from "lucide-react";

function ChartCard({ title, icon: Icon, loading, children }: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  loading?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h3 className="font-semibold flex items-center gap-2 mb-5">
        <Icon className="h-4 w-4 text-primary" />
        {title}
      </h3>
      {loading ? (
        <Skeleton className="h-48 w-full" />
      ) : (
        children
      )}
    </div>
  );
}

const CHART_COLORS = {
  primary: "#00e5ff",
  grid: "hsl(220 30% 18%)",
  text: "hsl(210 20% 55%)",
};

export default function Analytics() {
  const { data: summary, isLoading: summaryLoading } = useGetAnalyticsSummary({
    query: { queryKey: getGetAnalyticsSummaryQueryKey() },
  });
  const { data: topGestures, isLoading: topLoading } = useGetTopGestures(
    { limit: 8 },
    { query: { queryKey: getGetTopGesturesQueryKey({ limit: 8 }) } }
  );
  const { data: daily, isLoading: dailyLoading } = useGetDailyAnalytics({
    query: { queryKey: getGetDailyAnalyticsQueryKey() },
  });
  const { data: confidenceTrend, isLoading: trendLoading } = useGetConfidenceTrend({
    query: { queryKey: getGetConfidenceTrendQueryKey() },
  });

  const dailyData = daily?.map((d) => ({
    date: new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    count: d.count,
  })) ?? [];

  const trendData = confidenceTrend?.map((d) => ({
    ...d,
    confidence: parseFloat((d.confidence * 100).toFixed(1)),
  })) ?? [];

  return (
    <Layout>
      <div className="p-8 max-w-5xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Analytics</h1>
          <p className="text-muted-foreground mt-1">Your sign language detection statistics</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {summaryLoading ? (
            [...Array(4)].map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)
          ) : (
            <>
              <div className="rounded-xl border border-border bg-card p-4 text-center" data-testid="stat-total">
                <p className="text-2xl font-bold text-primary">{summary?.totalPredictions ?? 0}</p>
                <p className="text-xs text-muted-foreground mt-1">Total Detections</p>
              </div>
              <div className="rounded-xl border border-border bg-card p-4 text-center" data-testid="stat-unique">
                <p className="text-2xl font-bold text-primary">{summary?.uniqueGestures ?? 0}</p>
                <p className="text-xs text-muted-foreground mt-1">Unique Gestures</p>
              </div>
              <div className="rounded-xl border border-border bg-card p-4 text-center" data-testid="stat-confidence">
                <p className="text-2xl font-bold text-primary">
                  {summary ? `${(summary.avgConfidence * 100).toFixed(0)}%` : "—"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">Avg Confidence</p>
              </div>
              <div className="rounded-xl border border-border bg-card p-4 text-center" data-testid="stat-today">
                <p className="text-2xl font-bold text-primary">{summary?.todayCount ?? 0}</p>
                <p className="text-xs text-muted-foreground mt-1">Today</p>
              </div>
            </>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <ChartCard title="Daily Detections (30 days)" icon={BarChart2} loading={dailyLoading}>
            {dailyData.length === 0 ? (
              <p className="text-center text-muted-foreground py-10 text-sm">No data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={dailyData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: CHART_COLORS.text }} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: CHART_COLORS.text }} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ background: "hsl(220 35% 10%)", border: "1px solid hsl(220 30% 18%)", borderRadius: 8, fontSize: 12 }}
                    labelStyle={{ color: "hsl(210 20% 95%)" }}
                    itemStyle={{ color: CHART_COLORS.primary }}
                  />
                  <Bar dataKey="count" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>

          <ChartCard title="Top Gestures" icon={Activity} loading={topLoading}>
            {!topGestures?.length ? (
              <p className="text-center text-muted-foreground py-10 text-sm">No data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={topGestures}
                  layout="vertical"
                  margin={{ top: 4, right: 4, bottom: 0, left: 40 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: CHART_COLORS.text }} tickLine={false} axisLine={false} />
                  <YAxis dataKey="gesture" type="category" tick={{ fontSize: 10, fill: CHART_COLORS.text }} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ background: "hsl(220 35% 10%)", border: "1px solid hsl(220 30% 18%)", borderRadius: 8, fontSize: 12 }}
                    labelStyle={{ color: "hsl(210 20% 95%)" }}
                    itemStyle={{ color: CHART_COLORS.primary }}
                  />
                  <Bar dataKey="count" fill={CHART_COLORS.primary} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </div>

        <ChartCard title="Confidence Trend (last 50 detections)" icon={TrendingUp} loading={trendLoading}>
          {trendData.length === 0 ? (
            <p className="text-center text-muted-foreground py-10 text-sm">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={trendData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
                <XAxis dataKey="index" tick={{ fontSize: 10, fill: CHART_COLORS.text }} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: CHART_COLORS.text }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: "hsl(220 35% 10%)", border: "1px solid hsl(220 30% 18%)", borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: "hsl(210 20% 95%)" }}
                  itemStyle={{ color: CHART_COLORS.primary }}
                  formatter={(v: number) => [`${v}%`, "Confidence"]}
                />
                <Line
                  type="monotone"
                  dataKey="confidence"
                  stroke={CHART_COLORS.primary}
                  strokeWidth={2}
                  dot={{ r: 3, fill: CHART_COLORS.primary, strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>
    </Layout>
  );
}
