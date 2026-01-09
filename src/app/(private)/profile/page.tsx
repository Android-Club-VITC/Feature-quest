import { getSession } from "@/src/lib/auth-server";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import Image from "next/image";
import ProfilePage from "@/src/components/ProfilePage";

import TeamManagement from "./TeamManagement";

export default async function ProfilePageWrapper() {
  const session = await getSession();
  const user = session?.user;

  if (!user) {
    return <div>Please log in to view your profile.</div>;
  }

  return <ProfilePage user={user} />;
}
