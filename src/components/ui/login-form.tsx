"use client";

import { useState } from "react";
import { ArrowLeft, GalleryVerticalEnd } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

import { Button } from "@/src/components/ui/button";
import { FieldDescription, FieldGroup } from "@/src/components/ui/field";
import { cn } from "@/src/lib/utils";
import { authClient } from "@/src/lib/auth-client";
import { QuestLogo } from "./QuestLogo";
import { TrophyIcon } from "./TrophyIcon";

const GoogleIcon = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    await authClient.signIn.social(
      {
        provider: "google",
        callbackURL: "/dashboard",
      },
      {
        onRequest: () => setLoading(true),
        onSuccess: () => {
          toast.success("Redirecting to Google...");
        },
        onError: (ctx) => {
          setLoading(false);
          toast.error("Sign in failed", {
            description: ctx.error.message,
          });
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-background">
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
          font-family: 'Impact', 'Arial Black', sans-serif;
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

      {/* Decorative background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute top-40 right-10 w-40  h-40 bg-primary/10 border-brutal -rotate-12"
          style={{
            transform: "rotate(-12deg)",
            width: "10rem",
            height: "10rem",
            top: "10rem",
            right: "2.5rem",
          }}
        />
        <div
          className="absolute bottom-20 left-20 w-32 h-32 bg-secondary/40 border-brutal rotate-6"
          style={{
            transform: "rotate(6deg)",
            width: "8rem",
            height: "8rem",
            bottom: "5rem",
            left: "5rem",
          }}
        />
        <div
          className="absolute top-1/2 left-1/3 w-20 h-20 bg-accent/15 border-brutal rotate-12"
          style={{
            transform: "rotate(12deg)",
            width: "5rem",
            height: "5rem",
            top: "50%",
            left: "33%",
          }}
        />
      </div>

      {/* Header */}
      <div
        className="border-b-brutal p-4 bg-background relative z-10"
        style={{ padding: "1rem", zIndex: 10 }}
      >
        <a
          href="/login"
          className="flex items-center gap-3"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            textDecoration: "none",
            color: "inherit",
          }}
        >
          <QuestLogo size={36} />
          <span
            className="font-display font-bold text-xl tracking-tight"
            style={{
              fontWeight: "bold",
              fontSize: "1.25rem",
              letterSpacing: "-0.025em",
            }}
          >
            FEATURE<span className="text-primary">QUEST</span>
          </span>
        </a>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-8 relative z-10">
        <div className="w-full max-w-md space-y-8">
          {/* Title */}
          <div className="border-brutal-thick bg-foreground text-background p-8 relative overflow-hidden">
            <div className="absolute -right-2 -bottom-2 opacity-10">
              <TrophyIcon size={100} />
            </div>
            <div className="system-label text-secondary mb-2">
              NEW PARTICIPANT
            </div>
            <h1 className="font-display text-4xl font-bold uppercase tracking-tight">
              Register
            </h1>
          </div>

          {/* Google Auth Form */}
          <div
            className="border-brutal p-8 bg-background space-y-6"
            style={{ padding: "2rem" }}
          >
            <div
              className="text-center space-y-2"
              style={{ textAlign: "center" }}
            >
              <h2
                className="font-display text-2xl font-bold uppercase tracking-tight"
                style={{
                  fontSize: "1.5rem",
                  fontWeight: "bold",
                  textTransform: "uppercase",
                  letterSpacing: "-0.025em",
                  marginBottom: "0.5rem",
                }}
              >
                Sign in with Google
              </h2>
              <p
                className="font-mono text-sm text-muted-foreground"
                style={{ fontSize: "0.875rem" }}
              >
                Use your Google account to continue. No passwords required.
              </p>
            </div>

            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-3 disabled:opacity-50"
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.75rem",
              }}
            >
              <GoogleIcon size={20} />
              {loading ? "SIGNING IN..." : "CONTINUE WITH GOOGLE"}
            </button>

            <div className="text-center" style={{ textAlign: "center" }}>
              <p
                className="font-mono text-xs text-muted-foreground"
                style={{ fontSize: "0.75rem" }}
              >
                By continuing you agree to our{" "}
                <span
                  className="text-primary hover:underline cursor-pointer"
                  style={{ cursor: "pointer" }}
                >
                  Terms of Service
                </span>{" "}
                and{" "}
                <span
                  className="text-primary hover:underline cursor-pointer"
                  style={{ cursor: "pointer" }}
                >
                  Privacy Policy
                </span>
                .
              </p>
            </div>
          </div>

          {/* Login Link */}
          <div className="text-center" style={{ textAlign: "center" }}>
            <a
              href="/login"
              className="font-mono text-sm text-muted-foreground hover:text-primary transition-colors"
              style={{
                fontSize: "0.875rem",
                textDecoration: "none",
                transition: "color 0.2s",
              }}
            >
              ALREADY REGISTERED? → <span className="text-tertiary">LOGIN</span>
            </a>
          </div>

          {/* Footer System Text */}
          <div
            className="border-dashed-brutal p-4 text-center bg-surface-sunken"
            style={{ padding: "1rem", textAlign: "center" }}
          >
            <span className="system-label">ACCESS CONTROLLED ENVIRONMENT</span>
          </div>
        </div>
      </div>
    </div>
  );
}
