import { useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth";

export function useRegister() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    agreeToTerms: false
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
    if (error) setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validations
    if (!formData.name.trim()) {
      setError("Name is required");
      return;
    }
    if (!formData.email.trim()) {
      setError("Email is required");
      return;
    }
    if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setError("Please enter a valid email address");
      return;
    }
    if (!formData.password) {
      setError("Password is required");
      return;
    }
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (!formData.agreeToTerms) {
      setError("You must agree to the Terms & Conditions");
      return;
    }

    setIsLoading(true);

    try {
      const data = await authService.register(formData);
      if (data.success) {
        if (typeof window !== "undefined") {
          localStorage.setItem("register_email", formData.email);
        }
        setSuccess(true);
        setError("");

        // Auto navigate to verify page after 2 seconds
        setTimeout(() => {
          router.push("/verify");
        }, 2000);
      } else {
        setError(data.message || "Registration failed");
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || "An error occurred during registration";
      setError(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const acceptTerms = () => {
    setFormData(prev => ({ ...prev, agreeToTerms: true }));
  };

  return {
    formData,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    error,
    setError,
    success,
    isLoading,
    showTermsModal,
    setShowTermsModal,
    handleChange,
    handleSubmit,
    acceptTerms
  };
}
