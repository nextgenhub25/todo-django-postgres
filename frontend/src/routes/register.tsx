import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { useMutation } from "@tanstack/react-query";

export const Route = createFileRoute("/register")({
  component: RouteComponent,
});

type RegisterProps = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: "user" | "admin";
};

const registerItem: { name: keyof RegisterProps }[] = [
  { name: "name" },
  { name: "email" },
  { name: "password" },
  { name: "confirmPassword" },
  { name: "role" },
];

const registerSchema = z
  .object({
    name: z.string().min(1, "Name is required"),

    email: z.string().email("Invalid email"),

    password: z.string().min(6, "Password must be at least 6 characters"),

    confirmPassword: z
      .string()
      .min(6, "Confirm password must be at least 6 characters"),

    role: z.enum(["user", "admin"]),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

function RouteComponent() {
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const registerMutation = useMutation({
    mutationFn: async (data: RegisterProps) => {
      const res = await fetch("http://127.0.0.1:8000/api/users/", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(data),
      });

      if (!res.ok) {
        throw new Error("Registration failed");
      }

      return res.json();
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RegisterProps>({
    resolver: zodResolver(registerSchema),

    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "user",
    },
  });

  const onSubmit = async (data: RegisterProps) => {
    try {
      await registerMutation.mutateAsync(data);

      console.log("User registered");

      toast.success("Registration successful");

      reset();

      navigate({ to: "/login" });
    } catch (error) {
      console.error(error);

      toast.error("Registration failed");
    }
  };

  return (
    <div className="px-10 md:px-20">
      <div className="flex flex-col justify-center items-center gap-5 mt-10 rounded-md shadow-xl max-w-md mx-auto py-10">
        <h2 className="font-bold text-2xl">Register</h2>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="w-full px-5"
        >
          {registerItem.map((item) => (
            <div
              className="flex flex-col gap-2 mb-5"
              key={item.name}
            >
              <label className="capitalize text-sm font-medium text-gray-500">
                {item.name}
              </label>

              {item.name === "role" ? (
                <select
                  {...register("role")}
                  className="border border-teal-500 p-2 rounded-md w-full"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              ) : item.name === "password" ||
                item.name === "confirmPassword" ? (
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    {...register(item.name)}
                    className="border border-teal-500 p-2 rounded-md w-full"
                  />
                </div>
              ) : (
                <input
                  type={item.name === "email" ? "email" : "text"}
                  {...register(item.name)}
                  className="border border-teal-500 p-2 rounded-md w-full"
                />
              )}

              {errors[item.name] && (
                <p className="text-red-500 text-sm">
                  {errors[item.name]?.message}
                </p>
              )}
            </div>
          ))}

          <div className="flex flex-col gap-3">
            <button
              type="submit"
              disabled={registerMutation.isPending}
              className="bg-teal-500 p-2 rounded-md text-white font-bold cursor-pointer disabled:opacity-50"
            >
              {registerMutation.isPending
                ? "Registering..."
                : "Register"}
            </button>

            {registerMutation.isError && (
              <p className="text-red-500 text-sm text-center">
                Registration failed
              </p>
            )}

            <p className="text-sm text-gray-500 text-center">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-teal-500 font-medium"
              >
                Login
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}