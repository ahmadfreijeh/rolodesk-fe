"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ErrorAlert } from "@/components/error-alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api-error";
import { login } from "@/lib/auth-api";
import { saveToken } from "@/lib/auth-token";

const schema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

type SignInValues = z.infer<typeof schema>;

export function SignInForm() {
  const router = useRouter();
  const [failure, setFailure] = useState<ApiError | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  function showError(error: ApiError) {
    let shownOnField = false;
    for (const { path, message } of error.issues ?? []) {
      if (path === "email" || path === "password") {
        setError(path, { message });
        shownOnField = true;
      }
    }
    if (!shownOnField) {
      setFailure(error);
    }
  }

  async function onValid(values: SignInValues) {
    setFailure(null);
    try {
      const { token } = await login(values);
      saveToken(token);
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      showError(error);
      return;
    }
    // Next.js keeps this page alive in the background, so clear the password.
    reset();
    router.replace("/");
  }

  return (
    // method="post" keeps the password out of the URL if the form is sent
    // before the page's JavaScript has loaded.
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit(onValid, () => setFailure(null))}
      className="flex flex-col gap-4"
    >
      {failure && (
        <ErrorAlert
          message={failure.message}
          requestId={
            failure.code === "InternalError" ? failure.requestId : undefined
          }
        />
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="username"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email && "email-error"}
          {...register("email")}
        />
        {errors.email && (
          <p id="email-error" className="text-xs text-danger">
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={!!errors.password}
          aria-describedby={errors.password && "password-error"}
          {...register("password")}
        />
        {errors.password && (
          <p id="password-error" className="text-xs text-danger">
            {errors.password.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
