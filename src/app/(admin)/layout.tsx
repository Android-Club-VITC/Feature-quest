import React from "react";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/src/lib/auth";
import { AdminNav } from "@/src/components/admin";

const AdminLayout = async ({ children }: { children: React.ReactNode }) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/signin");
  }

  const { error, success } = await auth.api.userHasPermission({
    body: {
      userId: session.user.id,
      permissions: {
        user: ["create"],
      },
    },
    headers: await headers(),
  });
  if (error) {
    redirect("/error");
  }
  if (!success) {
    redirect("/unauthorized");
  }

  return (
    <div className="container mx-auto p-6">
      <AdminNav />
      <div>{children}</div>
    </div>
  );
};

export default AdminLayout;
