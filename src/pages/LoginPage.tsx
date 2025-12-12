import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { signIn, signInWithGoogle } from "@/services/authService";
import { Loader2 } from "lucide-react";
import { LogoIcon } from "@/components/Logo";

/**
 * Login Page Component
 * Handles user authentication with email/password and Google OAuth
 */
export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await signIn(email, password);
      toast({
        title: "Success",
        description: "Logged in successfully!",
      });
      navigate("/dashboard");
    } catch (error: any) {
      toast({
        title: "Error",
        description:
          error.message || "Failed to log in. Please check your credentials.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to log in with Google.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-5xl grid gap-0 overflow-hidden rounded-[40px] border border-border/60 shadow-[0_45px_120px_rgba(15,18,35,0.18)] lg:grid-cols-2">
        <div className="relative hidden lg:flex flex-col justify-between bg-gradient-to-br from-primary via-primary/80 to-accent text-primary-foreground p-10">
          <div>
            <p className="text-xs uppercase tracking-[0.5em] opacity-80">
              Job Application Tracker
            </p>
            <h2 className="mt-6 text-4xl font-semibold leading-tight">
              Stay intentional with every outreach.
            </h2>
            <p className="mt-4 text-base opacity-90">
              Real-time reminders, curated insights, and exports tailored for
              Kenyan recruiters.
            </p>
          </div>
          <div className="mt-16">
            <div className="flex items-center gap-3">
              <LogoIcon size={48} className="opacity-90" />
              <div>
                <p className="text-lg font-bold">JobTrack</p>
                <p className="text-sm opacity-70">Crafted for ambitious pros</p>
              </div>
            </div>
          </div>
          <div className="pointer-events-none absolute -bottom-10 right-10 h-40 w-40 rounded-full border border-white/40" />
        </div>

        <div className="bg-card/90 p-8 sm:p-12">
          <div className="space-y-3 text-center mb-8">
            <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">
              Welcome back
            </p>
            <h1 className="text-3xl font-semibold">Log into your studio</h1>
            <p className="text-muted-foreground">
              Keep tabs on every application, follow-up, and offer in one tidy
              canvas.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@yoursite.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link to="/forgot-password" className="text-sm underline-link">
                  Forgot password?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Logging in...
                </>
              ) : (
                "Log In"
              )}
            </Button>
            <div className="text-center text-xs uppercase tracking-[0.3em] text-muted-foreground">
              or
            </div>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={handleGoogleLogin}
              disabled={loading}
            >
              Continue with Google
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link to="/signup" className="font-medium underline-link">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
