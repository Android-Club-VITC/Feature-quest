import { LoginForm } from "@/src/components/ui/login-form";

export default function LoginPage() {
  return (
    <div className="bg-background flex min-h-svh flex-col items-center justify-center gap-6">
      <div className="w-full">
        <LoginForm />
      </div>
    </div>
  );
}
