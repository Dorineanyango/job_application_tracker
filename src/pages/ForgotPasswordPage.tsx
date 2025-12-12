import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { resetPassword } from "@/services/authService";
import { ArrowLeft, Briefcase, Loader2 } from "lucide-react";

/**
 * Forgot Password Page Component
 * Allows users to request a password reset email
 */
export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const { toast } = useToast();

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await resetPassword(email);
      setEmailSent(true);
      toast({
        title: "Success",
        description:
          "Password reset instructions have been sent to your email.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description:
          error.message || "Failed to send reset email. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (emailSent) {
    return (
      <div className="min-h-screen bg-background px-4 py-10 flex items-center justify-center">
        <div className="w-full max-w-xl rounded-[32px] border border-border/60 bg-card/90 p-10 text-center shadow-[0_35px_90px_rgba(15,18,35,0.15)]">
          <div className="flex justify-center mb-6">
            <div className="h-14 w-14 rounded-2xl bg-primary/15 text-primary flex items-center justify-center">
              <Briefcase className="h-6 w-6" />
            </div>
          </div>
          <h1 className="text-3xl font-semibold">Check your inbox</h1>
          <p className="mt-2 text-muted-foreground">
            We've sent password reset instructions to{" "}
            <span className="font-medium text-foreground">{email}</span>. Follow
            the link within the next hour to secure your account.
          </p>
          <Link to="/login" className="mt-8 inline-flex">
            <Button variant="outline" className="mx-auto">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Login
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-5xl grid gap-0 overflow-hidden rounded-[40px] border border-border/60 shadow-[0_45px_120px_rgba(15,18,35,0.18)] lg:grid-cols-2">
        <div className="relative hidden lg:flex flex-col justify-between bg-gradient-to-br from-[hsla(32,63%,94%,0.9)] via-[hsla(196,80%,90%,0.6)] to-[hsla(16,84%,52%,0.4)] text-foreground p-10">
          <div>
            <p className="text-xs uppercase tracking-[0.5em] text-muted-foreground">
              Need a new link?
            </p>
            <h2 className="mt-6 text-4xl font-semibold leading-tight">
              Reset access in minutes.
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
              We send a secure link straight to your inbox so you can dive back
              into applications without delay.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center">
              <Briefcase className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.4em] text-muted-foreground">
                Nia workflow
              </p>
              <p className="text-lg font-medium">Secure by design</p>
            </div>
          </div>
          <div className="pointer-events-none absolute -bottom-8 right-8 h-28 w-28 rounded-[2rem] border border-primary/30" />
        </div>

        <div className="bg-card/90 p-8 sm:p-12">
          <div className="space-y-3 text-center mb-8">
            <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">
              Forgot password
            </p>
            <h1 className="text-3xl font-semibold">Send reset instructions</h1>
            <p className="text-muted-foreground">
              Enter the email tied to your account and we'll email you a secure
              recovery link.
            </p>
          </div>

          <form onSubmit={handleResetPassword} className="space-y-5">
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
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                "Email me the link"
              )}
            </Button>
            <Link to="/login" className="inline-flex w-full">
              <Button variant="ghost" className="w-full">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Login
              </Button>
            </Link>
          </form>
        </div>
      </div>
    </div>
  );
}
