import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { signUp, signInWithGoogle } from "@/services/authService";
import { Loader2 } from "lucide-react";
import { LogoIcon } from "@/components/Logo";

export function SignUpPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords do not match.",
        variant: "destructive",
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: "Error",
        description: "Password must be at least 6 characters long.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      await signUp(email, password, name);
      toast({
        title: "Success",
        description:
          "Account created successfully! Please check your email to verify your account.",
      });
      navigate("/login");
    } catch (error: any) {
      toast({
        title: "Error",
        description:
          error.message || "Failed to create account. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      await signInWithGoogle();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to sign up with Google.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-5xl grid gap-0 overflow-hidden rounded-[40px] border border-border/60 shadow-[0_45px_120px_rgba(15,18,35,0.18)] lg:grid-cols-2">
        <div className="relative hidden lg:flex flex-col justify-between bg-gradient-to-br from-accent via-accent/70 to-primary text-primary-foreground p-10">
          <div>
            <p className="text-xs uppercase tracking-[0.5em] opacity-80">
              Create your studio
            </p>
            <h2 className="mt-6 text-4xl font-semibold leading-tight">
              Map every opportunity with clarity.
            </h2>
            <p className="mt-4 text-base opacity-90">
              Build a tailored pipeline for Nairobi, Mombasa, and remote-first
              roles with effortless tracking.
            </p>
          </div>
          <div className="mt-16 flex items-center gap-3">
            <LogoIcon size={48} className="opacity-90" />
            <div>
              <p className="text-lg font-bold">JobTrack</p>
              <p className="text-sm opacity-70">
                Built for ambitious applicants
              </p>
            </div>
          </div>
          <div className="pointer-events-none absolute -top-6 right-6 h-24 w-24 rounded-[2rem] border border-white/40" />
        </div>

        <div className="bg-card/90 p-8 sm:p-12">
          <div className="space-y-3 text-center mb-8">
            <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">
              Join the workspace
            </p>
            <h1 className="text-3xl font-semibold">Create your account</h1>
            <p className="text-muted-foreground">
              Capture roles from BrighterMonday, Fuzu, and beyond with one
              cohesive tracker.
            </p>
          </div>

          <form onSubmit={handleSignUp} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Sena Kamau"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
              />
            </div>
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
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                "Sign Up"
              )}
            </Button>
            <div className="text-center text-xs uppercase tracking-[0.3em] text-muted-foreground">
              or
            </div>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={handleGoogleSignUp}
              disabled={loading}
            >
              Continue with Google
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="font-medium underline-link">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
