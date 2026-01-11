"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/src/lib/auth-client";
import { toast } from "sonner";
import { QuestLogo } from "@/src/components/ui/QuestLogo";
import { Menu, X } from "lucide-react";

const navItems = [
  { path: "/challenges", label: "CHALLENGES" },
  { path: "/leaderboard", label: "LEADERBOARD" },
  { path: "/features", label: "FEATURES" },
  { path: "/profile", label: "PROFILE" },
];

const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    setIsLoggingOut(true);
    toast.loading("Signing out...", { id: "logout" });

    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          toast.success("Signed out", { id: "logout" });
          router.push("/signin");
          router.refresh();
        },
        onError: () => {
          setIsLoggingOut(false);
          toast.error("Failed to sign out", { id: "logout" });
        },
      },
    });
  };

  return (
    <nav
      className="bg-background sticky top-0 z-50
                border-b-2 border-foreground
                shadow-[0_2px_0_0_hsl(var(--foreground))]"
    >
      <style>{`
        .border-brutal {
          border: 3px solid #000;
          box-shadow: 4px 4px 0 #000;
        }
        .border-brutal-thick {
          border: 4px solid #000;
          box-shadow: 6px 6px 0 #000;
        }
        .border-dashed-brutal {
          border: 2px dashed #000;
        }
        .border-b-brutal {
          border-bottom: 3px solid #000;
        }
        .system-label {
          font-family: 'Courier New', monospace;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: #666;
        }
        .font-display {
          font-family: 'Impact', 'Arial Black', sans-serif;
        }
        .font-mono {
          font-family: 'Courier New', monospace;
        }
        .btn-primary {
          background: #000;
          color: #fff;
          border: 3px solid #000;
          padding: 1rem 2rem;
          font-family:'Courier New', monospace;
          font-weight: 700;
          font-size: 1rem;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.2s;
          box-shadow: 4px 4px 0 #666;
        }
        .btn-primary:hover:not(:disabled) {
          transform: translate(2px, 2px);
          box-shadow: 2px 2px 0 #666;
        }
        .btn-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .bg-background {
          background-color: #f5f5f0;
        }
        .bg-foreground {
          background-color: #000;
        }
        .text-background {
          color: #f5f5f0;
        }
        .bg-surface-sunken {
          background-color: #e8e8dd;
        }
        .text-primary {
          color: #ff6b35;
        }
        .text-secondary {
          color: #ffd23f;
        }
        .text-tertiary {
          color: #00d4ff;
        }
        .text-muted-foreground {
          color: #666;
        }
        .bg-primary\\/10 {
          background-color: rgba(255, 107, 53, 0.1);
        }
        .bg-secondary\\/40 {
          background-color: rgba(255, 210, 63, 0.4);
        }
        .bg-accent\\/15 {
          background-color: rgba(0, 212, 255, 0.15);
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <QuestLogo size={32} />
            <span className="font-bold text-xl md:text-2xl tracking-tight">
              FEATURE<span className="text-primary">QUEST</span>
            </span>
          </div>

          {/* Navigation */}
          <div className="hidden md:flex items-center">
            {navItems.map((item) => {
              const isActive = pathname === item.path;

              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`
                    px-4 py-2 font-mono text-sm uppercase tracking-wide
                    border-l-brutal transition-colors
                    ${
                      isActive
                        ? "bg-foreground text-background"
                        : "hover:bg-secondary"
                    }
                  `}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* Auth Action */}
            {!isPending &&
              session !== undefined &&
              (session ? (
                <button
                  onClick={handleSignOut}
                  disabled={isLoggingOut}
                  style={{
                    backgroundColor: "#00d4ff",
                    color: "#000",
                    border: "3px solid #000",
                  }}
                  className="
                    ml-6 px-4 py-2 font-mono text-sm uppercase tracking-wide
                    border-l-brutal
                    hover:opacity-90 transition-opacity disabled:opacity-50
                  "
                >
                  {isLoggingOut ? "LOGGING OUT…" : "LOGOUT"}
                </button>
              ) : (
                <Link
                  href="/signin"
                  className="
                    px-4 py-2 font-mono text-sm uppercase tracking-wide
                    border-l-brutal bg-foreground text-background
                    hover:opacity-90 transition-opacity
                  "
                >
                  LOGIN
                </Link>
              ))}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 border-brutal bg-background"
            aria-label="Toggle mobile menu"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t-2 border-foreground bg-background">
          <div className="px-4 py-4 space-y-2">
            {navItems.map((item) => {
              const isActive = pathname === item.path;

              return (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`
                    block px-4 py-3 font-mono text-sm uppercase tracking-wide
                    border-brutal transition-colors
                    ${
                      isActive
                        ? "bg-foreground text-background"
                        : "hover:bg-secondary"
                    }
                  `}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* Mobile Auth Action */}
            {!isPending &&
              session !== undefined &&
              (session ? (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleSignOut();
                  }}
                  disabled={isLoggingOut}
                  style={{
                    backgroundColor: "#00d4ff",
                    color: "#000",
                    border: "3px solid #000",
                  }}
                  className="
                    w-full mt-4 px-4 py-3 font-mono text-sm uppercase tracking-wide
                    border-brutal
                    hover:opacity-90 transition-opacity disabled:opacity-50
                  "
                >
                  {isLoggingOut ? "LOGGING OUT…" : "LOGOUT"}
                </button>
              ) : (
                <Link
                  href="/signin"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="
                    block mt-4 px-4 py-3 font-mono text-sm uppercase tracking-wide
                    border-brutal bg-foreground text-background text-center
                    hover:opacity-90 transition-opacity
                  "
                >
                  LOGIN
                </Link>
              ))}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
