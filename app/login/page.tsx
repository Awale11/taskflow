"use client";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const { error } = await authClient.signIn.email({
        email,
        password,
      });

      if (error) {
        setError(error.message || "Login failed. Please try again.");
        return;
      }
      router.push("/dashboard");
    } catch (error) {
      setError("Something went wrong. Please try again");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="max-w-xl mx-auto mt-10 p-6">
      <h1 className="text-3xl text-gray-800 text-center font-bold mb-4">
        Welcome Back!
      </h1>

      <div className="bg-gray-50 shadow-md rounded-lg p-6">
        <form onSubmit={handleLogin} className="flex flex-col gap-2">
          <label className="text-xl font-medium ">Email</label>
          <input
            className="border border-gray-300 rounded-lg w-full px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />
          <label className="text-xl font-medium ">Password</label>
          <input
            className="border border-gray-300 rounded-lg w-full px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
            type="password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />

          {error && <p className="text-red-600 text-sm mt-2">{error}</p>}

          <button
            className="flex-1 bg-rose-600 text-white px-4 py-2 rounded-md hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors mt-2 cursor-pointer"
            type="submit"
            disabled={loading}
          >
            {loading ? "Login..." : "Login"}
          </button>

          <div className="mt-6 text-center">
            <p className="text-m text-gray-600">Dont have an account?</p>
            <Link
              href="/register"
              className="mt-2 inline-block rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 transition"
            >
              Sign Up
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

//authClient: Better Auth ile giriş işlemini yapacak.
//useRouter: Giriş başarılı olduğunda kullanıcıyı başka sayfaya yönlendirecek.

// e.preventDefault() — Form gönderildiğinde sayfanın yeniden yüklenmesini engeller.
// setLoading(true) — Giriş işlemi devam ederken butonu devre dışı bırakır.
// authClient.signIn.email() — Better Auth'a e-posta ve şifreyi gönderir.
// if (error) — Giriş başarısızsa hata mesajını gösterir.
// router.push("/dashboard") — Giriş başarılıysa Dashboard'a yönlendirir.
// finally — İşlem başarılı veya başarısız olsa da loading durumunu kapatır.
