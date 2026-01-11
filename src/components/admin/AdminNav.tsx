"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/src/components/ui/button";
import { ArrowLeft, Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";

interface AdminNavProps {
  title?: string;
  description?: string;
  showBackButton?: boolean;
  backHref?: string;
}

const AdminNav: React.FC<AdminNavProps> = ({
  title = "Admin Panel",
  description = "System administration and management",
  showBackButton = true,
  backHref = "/dashboard",
}) => {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const isActive = (path: string) => {
    return pathname === path;
  };

  return (
    <div className="flex items-center justify-between mb-6 relative">
      <div className="flex items-center gap-4">
        {showBackButton && (
          <Button variant="outline" size="icon" asChild>
            <Link href={backHref}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
        )}
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="hidden md:flex gap-2">
        <Button variant={isActive("/admin") ? "default" : "outline"} asChild>
          <Link href="/admin">Users</Link>
        </Button>
        <Button
          variant={isActive("/admin/teams") ? "default" : "outline"}
          asChild
        >
          <Link href="/admin/teams">Teams</Link>
        </Button>
        <Button
          variant={isActive("/admin/questions") ? "default" : "outline"}
          asChild
        >
          <Link href="/admin/questions">Questions</Link>
        </Button>
        <Button
          variant={isActive("/admin/debug-challenges") ? "default" : "outline"}
          asChild
        >
          <Link href="/admin/debug-challenges">Debug Challenges</Link>
        </Button>
        <Button
          variant={isActive("/admin/features") ? "default" : "outline"}
          asChild
        >
          <Link href="/admin/features">Features</Link>
        </Button>
        <Button
          variant={isActive("/admin/riddles") ? "default" : "outline"}
          asChild
        >
          <Link href="/admin/riddles">Riddles</Link>
        </Button>
      </div>
      <div className="md:hidden">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </Button>
      </div>
      {isMenuOpen && (
        <div className="absolute top-full right-0 mt-2 w-48 bg-background border rounded-md shadow-lg z-50 md:hidden">
          <div className="flex flex-col p-2 gap-2">
            <Button
              variant={isActive("/admin") ? "default" : "outline"}
              asChild
              className="justify-start"
              onClick={() => setIsMenuOpen(false)}
            >
              <Link href="/admin">Users</Link>
            </Button>
            <Button
              variant={isActive("/admin/teams") ? "default" : "outline"}
              asChild
              className="justify-start"
              onClick={() => setIsMenuOpen(false)}
            >
              <Link href="/admin/teams">Teams</Link>
            </Button>
            <Button
              variant={isActive("/admin/questions") ? "default" : "outline"}
              asChild
              className="justify-start"
              onClick={() => setIsMenuOpen(false)}
            >
              <Link href="/admin/questions">Questions</Link>
            </Button>
            <Button
              variant={
                isActive("/admin/debug-challenges") ? "default" : "outline"
              }
              asChild
              className="justify-start"
              onClick={() => setIsMenuOpen(false)}
            >
              <Link href="/admin/debug-challenges">Debug Challenges</Link>
            </Button>
            <Button
              variant={isActive("/admin/features") ? "default" : "outline"}
              asChild
              className="justify-start"
              onClick={() => setIsMenuOpen(false)}
            >
              <Link href="/admin/features">Features</Link>
            </Button>
            <Button
              variant={isActive("/admin/riddles") ? "default" : "outline"}
              asChild
              className="justify-start"
              onClick={() => setIsMenuOpen(false)}
            >
              <Link href="/admin/riddles">Riddles</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminNav;
