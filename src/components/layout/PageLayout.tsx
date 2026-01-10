import { ReactNode } from "react";

interface PageLayoutProps {
  children: ReactNode;
  watermark?: string;
  sectionIndex?: string;
}

export const PageLayout = ({
  children,
  watermark,
  sectionIndex,
}: PageLayoutProps) => {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">

      {/* Decorative background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-1/4 -left-20 w-64 h-64 bg-secondary/20 border-brutal rotate-12 opacity-50" />
        <div className="absolute bottom-1/4 -right-16 w-48 h-48 bg-tertiary/15 border-brutal -rotate-6 opacity-50" />
        <div className="absolute top-3/4 left-1/4 w-24 h-24 bg-primary/10 border-brutal rotate-45 opacity-50" />
      </div>

      {/* Watermark */}
      {watermark && (
        <div className="watermark top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap z-0">
          {watermark}
        </div>
      )}

      <main className="container mx-auto px-4 py-8 relative z-10">

        {/* Section Index */}
        {sectionIndex && (
          <div className="section-index absolute top-4 right-4 bg-tertiary text-tertiary-foreground px-2 py-1 border-brutal">
            {sectionIndex}
          </div>
        )}

        {/* Content framing — THIS is the important addition */}
        <div className="border-brutal bg-background p-8">
          {children}
        </div>

      </main>
    </div>
  );
};
