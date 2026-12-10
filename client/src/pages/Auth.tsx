
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  BrainCircuit,
  ArrowRight,
  AlertCircle,
  Loader2,
  Coins,
} from "lucide-react";
import {
  apiRequest,
  saveAuthSession,
  type StoredUser,
} from "../utils/api";

interface AuthResponse {
  token: string;
  user: StoredUser;
}

export default function Auth() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";
      const payload = isLogin
        ? { email: email.trim(), password }
        : { name: name.trim(), email: email.trim(), password };

      const data = await apiRequest<AuthResponse>(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      saveAuthSession(data.token, data.user);
      navigate("/profile");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Authentication failed. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="max-w-md mx-auto px-6 pt-16 pb-24">
      <div className="p-8 rounded-3xl bg-white/95 border border-[#112422]/10 shadow-[0_20px_50px_rgba(17,36,34,0.07)]">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-7">
          <div className="w-11 h-11 rounded-2xl bg-[#112422] flex items-center justify-center mb-4">
            <BrainCircuit className="w-5 h-5 text-teal-300" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#112422]">
            {isLogin ? "Welcome back" : "Create your studio account"}
          </h1>
          <p className="text-xs text-[#4e6764] mt-1.5">
            {isLogin
              ? "Sign in to open your profile, credits, and mock interviews."
              : "Start with 5 free interview credits—no card required."}
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="grid grid-cols-2 p-1 rounded-full bg-[#fafaf6] border border-[#112422]/8 mb-6">
          <button
            type="button"
            onClick={() => {
              setIsLogin(true);
              setError("");
            }}
            className={`py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
              isLogin
                ? "bg-white text-[#112422] shadow-2xs"
                : "text-[#4e6764] hover:text-[#112422]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setIsLogin(false);
              setError("");
            }}
            className={`py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
              !isLogin
                ? "bg-white text-[#112422] shadow-2xs"
                : "text-[#4e6764] hover:text-[#112422]"
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold text-[#112422] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Anjali Sharma"
                className="w-full px-4 py-2.5 rounded-xl bg-[#fafaf6] border border-[#112422]/12 text-sm text-[#112422] focus:outline-none focus:border-teal-600 transition"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#112422] mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-2.5 rounded-xl bg-[#fafaf6] border border-[#112422]/12 text-sm text-[#112422] focus:outline-none focus:border-teal-600 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#112422] mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-4 py-2.5 rounded-xl bg-[#fafaf6] border border-[#112422]/12 text-sm text-[#112422] focus:outline-none focus:border-teal-600 transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 rounded-full bg-[#112422] hover:bg-teal-900 disabled:opacity-60 text-[#fafaf6] text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>{isLogin ? "Sign In" : "Create Account"}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {!isLogin && (
          <div className="mt-5 pt-4 border-t border-[#112422]/8 flex items-center justify-center gap-1.5 text-[11px] font-medium text-teal-800">
            <Coins className="w-3.5 h-3.5 text-teal-600" />
            <span>5 free mock interview credits included on signup</span>
          </div>
        )}
      </div>
    </main>
  );
}