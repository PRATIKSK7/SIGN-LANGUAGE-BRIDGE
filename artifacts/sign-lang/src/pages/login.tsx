import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Cpu, LogIn, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});
type FormValues = z.infer<typeof schema>;

const DEMO_EMAIL = "demo@signlang.ai";
const DEMO_PASSWORD = "demo1234";

export default function Login() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const loginMutation = useLogin();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const handleSuccess = (data: { token: string; user: Parameters<typeof login>[1] }) => {
    login(data.token, data.user);
    setLocation("/dashboard");
  };

  const handleError = (err: unknown) => {
    const apiErr = err as { data?: { error?: string } | null };
    toast({
      title: "Login failed",
      description: apiErr?.data?.error ?? "Invalid credentials",
      variant: "destructive",
    });
  };

  const onSubmit = (values: FormValues) => {
    loginMutation.mutate({ data: values }, { onSuccess: handleSuccess, onError: handleError });
  };

  const signInAsDemo = () => {
    loginMutation.mutate(
      { data: { email: DEMO_EMAIL, password: DEMO_PASSWORD } },
      { onSuccess: handleSuccess, onError: handleError }
    );
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <Cpu className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg">Sign<span className="text-primary">Bridge</span></span>
          </Link>
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-muted-foreground mt-1">Sign in to your account</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-8 space-y-4">
          {/* One-click demo button */}
          <Button
            type="button"
            variant="outline"
            className="w-full gap-2 border-primary/40 text-primary hover:bg-primary/10 hover:border-primary"
            onClick={signInAsDemo}
            disabled={loginMutation.isPending}
          >
            <Zap className="h-4 w-4" />
            {loginMutation.isPending ? "Signing in…" : "Try Demo Account"}
          </Button>

          <div className="relative flex items-center gap-3">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">or sign in manually</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="email"
                        placeholder="you@example.com"
                        autoCapitalize="none"
                        autoCorrect="off"
                        autoComplete="email"
                        data-testid="input-email"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="password"
                        placeholder="••••••••"
                        autoComplete="current-password"
                        data-testid="input-password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="w-full gap-2"
                disabled={loginMutation.isPending}
                data-testid="button-submit"
              >
                <LogIn className="h-4 w-4" />
                {loginMutation.isPending ? "Signing in…" : "Sign in"}
              </Button>
            </form>
          </Form>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-6">
          No account?{" "}
          <Link href="/register" className="text-primary hover:underline" data-testid="link-register">
            Create one
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
