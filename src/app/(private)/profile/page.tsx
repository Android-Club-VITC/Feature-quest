import { getSession } from "@/src/lib/auth-server";

import ProfilePage from "@/src/components/ProfilePage";

export default async function ProfilePageWrapper() {
  const session = await getSession();
  const user = session?.user;

  if (!user) {
    return <div>Please log in to view your profile.</div>;
  }

  return <ProfilePage user={user} />;
}
