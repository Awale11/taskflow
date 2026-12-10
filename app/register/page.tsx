"use client";

import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const { error } = await authClient.signUp.email({
        name,
        email,
        password,
      });

      if (error) {
        setError(error.message || "Registration failed. Please try again.");
        return;
      }

      router.push("/login");
    } catch (error) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 p-6">
      <h1 className="text-3xl font-bold text-gray-800 text-center mb-4">
        Create Account
      </h1>

      <div className="bg-gray-50 rounded-lg shadow-md p-6">
        <form onSubmit={handleRegister} className="flex flex-col gap-2">
          <label htmlFor="name" className="text-xl font-medium">
            Name
          </label>
          <input
            className="border border-gray-300 rounded-lg w-full px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
            type="text"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Please enter your name"
            required
          />
          <label htmlFor="email" className="text-xl font-medium">
            Email
          </label>
          <input
            className="border border-gray-300 rounded-lg w-full px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Please enter your email"
            required
          />
          <label htmlFor="password" className="text-xl font-medium">
            Password
          </label>
          <input
            className="border border-gray-300 rounded-lg w-full px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
            type="password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Please enter your password"
            required
          />

          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button
            className="flex-1 bg-rose-600 text-white py-2 px-4 rounded-md hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors mt-2 cursor-pointer"
            type="submit"
            disabled={loading}
          >
            {loading ? "Registering..." : "Register"}
          </button>

          <div className="mt-6 text-center">
            <p className="text-m text-gray-600">Already have an account?</p>

            <Link
              href="/login"
              className="mt-2 inline-block rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 transition"
            >
              Sign In
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
