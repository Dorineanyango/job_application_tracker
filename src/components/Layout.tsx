import { Navigation } from "./Navigation";

/**
 * Main Layout Component
 * Wraps all authenticated pages with navigation
 */
interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      <main className="container mx-auto px-4 py-10 lg:py-14">{children}</main>
    </div>
  );
}
