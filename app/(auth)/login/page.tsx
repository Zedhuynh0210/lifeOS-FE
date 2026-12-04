"use client";

import LoginView from "@/components/auth/login-view";
import { useLogin } from "@/hooks/auth/use-login";

export default function LoginPage() {
  const login = useLogin();

  return <LoginView {...login} />;
}
