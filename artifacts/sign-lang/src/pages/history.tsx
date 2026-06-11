import { useState } from "react";
import { motion } from "framer-motion";
import {
  useListPredictions,
  useDeletePrediction,
  useClearPredictions,
  getListPredictionsQueryKey,
  getGetAnalyticsSummaryQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2, X, History, AlertTriangle } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

const PAGE_SIZE = 20;

export default function HistoryPage() {
  const [page, setPage] = useState(0);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useListPredictions(
    { limit: PAGE_SIZE, offset: page * PAGE_SIZE },
    { query: { queryKey: getListPredictionsQueryKey({ limit: PAGE_SIZE, offset: page * PAGE_SIZE }) } }
  );

  const deleteMutation = useDeletePrediction();
  const clearMutation = useClearPredictions();

  const predictions = data?.predictions ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const handleDelete = (id: number) => {
    deleteMutation.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListPredictionsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetAnalyticsSummaryQueryKey() });
        },
        onError: () => toast({ title: "Failed to delete", variant: "destructive" }),
      }
    );
  };

  const handleClear = () => {
    clearMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPredictionsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetAnalyticsSummaryQueryKey() });
        setPage(0);
        toast({ title: "History cleared" });
      },
      onError: () => toast({ title: "Failed to clear", variant: "destructive" }),
    });
  };

  return (
    <Layout>
      <div className="p-8 max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Detection History</h1>
            <p className="text-muted-foreground mt-1">
              {total} total detection{total !== 1 ? "s" : ""}
            </p>
          </div>
          {total > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" className="gap-2" data-testid="button-clear-all">
                  <Trash2 className="h-4 w-4" />
                  Clear all
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                    Clear all history?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete all {total} detections. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleClear} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Clear all
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>

        <div className="rounded-xl border border-border bg-card overflow-hidden">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : predictions.length === 0 ? (
            <div className="py-20 text-center text-muted-foreground">
              <History className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p>No detections yet</p>
              <p className="text-sm mt-1">Start detecting gestures to build your history</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-[1fr_80px_80px_100px_40px] gap-4 px-4 py-3 border-b border-border text-xs text-muted-foreground font-medium">
                <span>Gesture</span>
                <span>Text</span>
                <span>Confidence</span>
                <span>Time</span>
                <span />
              </div>
              {predictions.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  data-testid={`row-prediction-${p.id}`}
                  className="grid grid-cols-[1fr_80px_80px_100px_40px] gap-4 px-4 py-3 border-b border-border last:border-0 items-center hover:bg-muted/40 transition-colors text-sm"
                >
                  <span className="font-medium">{p.gesture}</span>
                  <span className="text-muted-foreground truncate">{p.text}</span>
                  <span className="font-mono text-primary">{(p.confidence * 100).toFixed(0)}%</span>
                  <span className="text-muted-foreground text-xs">
                    {new Date(p.createdAt).toLocaleString()}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    onClick={() => handleDelete(p.id)}
                    disabled={deleteMutation.isPending}
                    data-testid={`button-delete-${p.id}`}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </motion.div>
              ))}
            </>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
              data-testid="button-prev-page"
            >
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {page + 1} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => p + 1)}
              data-testid="button-next-page"
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </Layout>
  );
}
