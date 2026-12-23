import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { z } from "zod";
import { User, Mail, Lock, Loader2 } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";

const SignUpSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const SignUpPage = () => {
  const { signup, isSigninUp } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(SignUpSchema),
  });

  const onSubmit = async (data) => {
    await signup(data);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold">Create Account</h1>
            <p className="mt-2 text-base-content/60">
              Join LeetLab and start practicing coding.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <div className="input input-bordered flex items-center gap-2 w-full">
                <User size={18} />
                <input
                  type="text"
                  className="grow"
                  placeholder="Your name"
                  {...register("name")}
                />
              </div>
              {errors.name && (
                <p className="text-error text-sm mt-1">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="label">Email</label>
              <div className="input input-bordered flex items-center gap-2 w-full">
                <Mail size={18} />
                <input
                  type="email"
                  className="grow"
                  placeholder="you@example.com"
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <p className="text-error text-sm mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="label">Password</label>
              <div className="input input-bordered flex items-center gap-2 w-full">
                <Lock size={18} />
                <input
                  type="password"
                  className="grow"
                  placeholder="At least 8 characters"
                  {...register("password")}
                />
              </div>
              {errors.password && (
                <p className="text-error text-sm mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSigninUp}
              className="btn btn-primary w-full"
            >
              {isSigninUp ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <p className="text-center text-sm">
            Already have an account?{" "}
            <Link to="/login" className="link link-primary">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:flex items-center justify-center bg-base-200 p-10">
        <div className="max-w-md text-center space-y-4">
          <h2 className="text-3xl font-bold">Welcome to LeetLab</h2>
          <p className="text-base-content/60">
            Build your problem-solving skills, practice coding, and track your
            progress.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;
