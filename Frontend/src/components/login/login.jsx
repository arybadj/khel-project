import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE } from "../../api";
import { setMetaTags } from "../../seo";


export default function Login({ onLogin }) {
  useEffect(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = origin ? `${origin}/login` : undefined;
    setMetaTags({
      title: "KHEL - Login",
      description: "Sign in or create your KHEL account.",
      url,
      type: "website",
    });
  }, []);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setFormError("");
    setIsLoading(true);

    try {
      const endpoint = isSignup
        ? `${API_BASE}/api/v1/auth/register`
        : `${API_BASE}/api/v1/auth/login`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const text = await res.text();
      let data;
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = {};
      }

      if (!res.ok)
        throw new Error(
          data?.message || (isSignup ? "Registration failed" : "Login failed")
        );

      localStorage.setItem("token", String(data.token || ""));

      if (typeof onLogin === "function") onLogin();
      navigate("/");
    } catch (err) {
      setFormError(err.message || "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* ✅ SAME THEME AS HOME (Main.jsx) */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800;900&family=Sora:wght@300;400;500;600;700;800&display=swap');

        :root {
          --primary: #6366f1;
          --primary-light: #818cf8;
          --primary-dark: #4f46e5;
          --secondary: #ec4899;
          --secondary-light: #f472b6;
          --accent: #10b981;
          --dark: #0f172a;
          --dark-light: #1e293b;
          --gray: #64748b;
          --light: #f8fafc;
        }

        * { font-family: 'Plus Jakarta Sans', sans-serif; }
        h1, h2, h3, h4, h5, h6 { font-family: 'Sora', sans-serif; }

        body {
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%);
          min-height: 100vh;
        }

        .glass-card {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .glass-card:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(99, 102, 241, 0.3);
          transform: translateY(-3px);
          box-shadow: 0 20px 60px rgba(99, 102, 241, 0.3);
        }

        .gradient-text {
          background: linear-gradient(135deg, #818cf8 0%, #ec4899 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .floating { animation: floating 3s ease-in-out infinite; }
        @keyframes floating {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }

        .auth-input {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.10);
          color: white;
        }
        .auth-input::placeholder { color: rgba(255,255,255,0.45); }
        .auth-input:focus {
          outline: none;
          border-color: rgba(129,140,248,0.55);
          box-shadow: 0 0 0 3px rgba(99,102,241,0.20);
        }
      `}</style>

      {/* ✅ HORIZONTAL LAYOUT (2 columns on desktop, stacks on mobile) */}
      <section className="relative overflow-hidden min-h-screen flex items-center justify-center p-4">
        {/* Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.15),transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_60%,rgba(236,72,153,0.15),transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_80%,rgba(16,185,129,0.1),transparent_50%)]" />
        </div>

        {/* Orbs */}
        <div className="absolute top-24 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl floating" />
        <div
          className="absolute bottom-24 right-10 w-96 h-96 bg-secondary/20 rounded-full blur-3xl floating"
          style={{ animationDelay: "1s" }}
        />

        <div className="relative z-10 w-full max-w-5xl">
          <div className="glass-card rounded-3xl shadow-[0_16px_50px_rgba(0,0,0,0.45)] overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* LEFT BRAND PANEL */}
              <div className="p-8 md:p-10 border-b md:border-b-0 md:border-r border-white/10">
                <img
                  src="/images/logo1.png"
                  alt="Logo"
                  className="h-16 w-16 object-contain"
                />

                <h2 className="mt-6 text-4xl font-black text-white leading-tight">
                  {isSignup ? (
                    <>
                      Create <span className="gradient-text">Account</span>
                    </>
                  ) : (
                    <>
                      Welcome <span className="gradient-text">Back</span>
                    </>
                  )}
                </h2>

                <p className="mt-3 text-gray-300 text-lg">
                  {isSignup
                    ? "Join our sports community and host or join verified tournaments."
                    : "Sign in to continue and explore top tournaments near you."}
                </p>

                <div className="mt-8 space-y-3 text-sm text-gray-300">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/5 border border-white/10">
                      ✓
                    </span>
                    <span>Verified events & organizers</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/5 border border-white/10">
                      📍
                    </span>
                    <span>Location-based tournaments</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/5 border border-white/10">
                      🏆
                    </span>
                    <span>Sort by prize & distance</span>
                  </div>
                </div>
              </div>

              {/* RIGHT FORM PANEL */}
              <div className="p-8 md:p-10">
                {formError && (
                  <div className="mb-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-200 border border-red-500/20">
                    {formError}
                  </div>
                )}

                <form onSubmit={submit} className="space-y-5">
                  <div className="space-y-1">
                    <label
                      htmlFor="email"
                      className="text-sm font-medium text-gray-200"
                    >
                      Email
                    </label>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      required
                      disabled={isLoading}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="auth-input block w-full px-3 py-3 rounded-xl disabled:opacity-60 disabled:cursor-not-allowed"
                      placeholder="your@email.com"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="password"
                      className="text-sm font-medium text-gray-200"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete={
                          isSignup ? "new-password" : "current-password"
                        }
                        required
                        disabled={isLoading}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="auth-input block w-full pr-14 pl-3 py-3 rounded-xl disabled:opacity-60 disabled:cursor-not-allowed"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm text-gray-300 hover:text-white transition"
                        onClick={() => setShowPassword((s) => !s)}
                        disabled={isLoading}
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className={`w-full py-3 px-4 rounded-xl text-white font-semibold transition-all duration-300 ${
                      isLoading
                        ? "bg-white/10 cursor-not-allowed border border-white/10"
                        : "bg-gradient-to-r from-indigo-500 to-violet-600 hover:shadow-[0_0_24px_rgba(99,102,241,0.55)]"
                    }`}
                  >
                    {isLoading
                      ? "Processing…"
                      : isSignup
                      ? "Create Account"
                      : "Sign In"}
                  </button>
                </form>

                <div className="mt-6 text-center text-sm">
                  {isSignup ? (
                    <p className="text-gray-300">
                      Already have an account?{" "}
                      <button
                        onClick={() => setIsSignup(false)}
                        className="font-semibold text-indigo-300 hover:text-indigo-200 transition"
                        disabled={isLoading}
                        type="button"
                      >
                        Sign in
                      </button>
                    </p>
                  ) : (
                    <p className="text-gray-300">
                      Don't have an account?{" "}
                      <button
                        onClick={() => setIsSignup(true)}
                        className="font-semibold text-indigo-300 hover:text-indigo-200 transition"
                        disabled={isLoading}
                        type="button"
                      >
                        Sign up
                      </button>
                    </p>
                  )}
                </div>

                <div className="mt-6 text-center text-xs text-gray-400">
                  By continuing, you agree to our{" "}
                  <span className="text-gray-300">Terms</span> &{" "}
                  <span className="text-gray-300">Privacy Policy</span>.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
