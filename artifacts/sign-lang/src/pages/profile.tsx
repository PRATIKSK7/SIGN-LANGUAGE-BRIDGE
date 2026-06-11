import { useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/useAuth";
import { Layout } from "@/components/Layout";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { User, Mail, Calendar, Shield } from "lucide-react";

export default function Profile() {
  const { user: authUser } = useAuth();
  const { data: user, isLoading } = useGetMe({
    query: { enabled: !!authUser, queryKey: getGetMeQueryKey() },
  });

  return (
    <Layout>
      <div className="p-8 max-w-xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Profile</h1>
          <p className="text-muted-foreground mt-1">Your account details</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          {isLoading ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Skeleton className="h-16 w-16 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-4 w-48" />
                </div>
              </div>
              <Skeleton className="h-px w-full" />
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : user ? (
            <>
              <div className="flex items-center gap-4 mb-6">
                <div className="h-16 w-16 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center flex-shrink-0">
                  <span className="text-2xl font-bold text-primary">
                    {user.name?.[0]?.toUpperCase() ?? "U"}
                  </span>
                </div>
                <div>
                  <h2 className="text-xl font-bold" data-testid="text-username">{user.name}</h2>
                  <p className="text-muted-foreground text-sm" data-testid="text-email">{user.email}</p>
                </div>
              </div>

              <div className="border-t border-border pt-4 space-y-4">
                <div className="flex items-center gap-3 py-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground">Full name</p>
                    <p className="text-sm font-medium">{user.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 py-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground">Email address</p>
                    <p className="text-sm font-medium">{user.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 py-2">
                  <Shield className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground">Account role</p>
                    <Badge variant="outline" className="mt-0.5 text-primary border-primary/30 bg-primary/5" data-testid="badge-role">
                      {user.role}
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center gap-3 py-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground">Member since</p>
                    <p className="text-sm font-medium" data-testid="text-joined">
                      {new Date(user.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <p className="text-muted-foreground text-center py-8">Could not load profile</p>
          )}
        </div>
      </div>
    </Layout>
  );
}
