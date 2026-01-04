import React from "react";
import Link from "next/link";
import { Button } from "@/src/components/ui/button";
import { ArrowLeft } from "lucide-react";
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

  const isActive = (path: string) => {
    return pathname === path;
  };

  return (
    <div className="flex items-center justify-between mb-6">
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
      <div className="flex gap-2">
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
      </div>
    </div>
  );
};

export default AdminNav;
