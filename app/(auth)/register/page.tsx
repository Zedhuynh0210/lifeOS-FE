"use client";

import RegisterView from "@/components/auth/register-view";
import { useRegister } from "@/hooks/auth/use-register";

export default function RegisterPage() {
  const register = useRegister();

  return <RegisterView {...register} />;
}
