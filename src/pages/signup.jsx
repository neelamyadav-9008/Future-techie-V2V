import { lazy, Suspense, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiArrowLeft, FiEye, FiEyeOff, FiLock, FiMail, FiUser, FiAlertCircle } from "react-icons/fi";
import API from "../api/api.js";
import BrandMark from "../components/BrandMark.jsx";
import { PageTransition } from "../components/MotionPrimitives.jsx";
import { setStoredAuth } from "../services/safetyService.js";

const AmbientPastelCanvas = lazy(() => import("../components/three/AmbientPastelCanvas.jsx"));

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleSignup(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await API.post("/auth/register", {
        name,
        email,
        password,
      });

      if (response.data?.user) {
        setStoredAuth(response.data.user, response.data.token);
        navigate("/dashboard");
      } else {
        navigate("/login");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not reach the authentication server. Start the backend or continue directly to the Dashboard."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageTransition className="relative min-h-screen flex flex-col justify-between px-4 py-8 sm:px-6">
      <Suspense fallback={null}>
        <AmbientPastelCanvas />
      </Suspense>
      <div className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#5d5164] hover:text-[#c8507d] transition-colors"
        >
          <FiArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>

        <Link
          to="/emergency"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#fdf2f7] px-3.5 py-2 text-xs font-semibold text-[#c8507d] border border-[#e892b2]/50 hover:bg-[#f9dce8]"
        >
          <FiAlertCircle className="h-4 w-4" aria-hidden="true" />
          <span>Emergency SOS</span>
        </Link>
      </div>

      <div className="relative z-10 mx-auto my-8 w-full max-w-md">
        <form
          onSubmit={handleSignup}
          className="glass-card rounded-3xl p-7 sm:p-9"
        >
          <div className="flex justify-center">
            <BrandMark />
          </div>

          <h1 className="font-display mt-5 text-center text-3xl font-semibold text-[#2a212f]">
            Create your account
          </h1>
          <p className="mt-2 text-center text-sm text-[#5d5164]">
            Set up your personal safety profile in under a minute.
          </p>

          <div className="mt-7 space-y-4">
            <div>
              <label htmlFor="signup-name" className="mb-1.5 block text-sm font-semibold text-[#2a212f]">
                Full name
              </label>
              <div className="relative">
                <FiUser className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c7083]" aria-hidden="true" />
                <input
                  id="signup-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  required
                  className="w-full rounded-xl border border-[#d4b8c6]/60 bg-white py-3 pl-10 pr-4 text-sm text-[#2a212f] placeholder:text-[#9c8ea3] focus:border-[#c8507d] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="signup-email" className="mb-1.5 block text-sm font-semibold text-[#2a212f]">
                Email address
              </label>
              <div className="relative">
                <FiMail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c7083]" aria-hidden="true" />
                <input
                  id="signup-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full rounded-xl border border-[#d4b8c6]/60 bg-white py-3 pl-10 pr-4 text-sm text-[#2a212f] placeholder:text-[#9c8ea3] focus:border-[#c8507d] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="signup-password" className="mb-1.5 block text-sm font-semibold text-[#2a212f]">
                Password
              </label>
              <div className="relative">
                <FiLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c7083]" aria-hidden="true" />
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  required
                  minLength={6}
                  className="w-full rounded-xl border border-[#d4b8c6]/60 bg-white py-3 pl-10 pr-11 text-sm text-[#2a212f] placeholder:text-[#9c8ea3] focus:border-[#c8507d] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#7c7083] hover:text-[#2a212f] cursor-pointer"
                >
                  {showPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div role="alert" className="mt-4 rounded-xl border border-[#e892b2] bg-[#fdf2f7] p-3 text-sm text-[#b42748]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-xl bg-[#c8507d] py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#b23f6a] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>

          <p className="mt-5 text-center text-sm text-[#5d5164]">
            Already registered?{" "}
            <Link to="/login" className="font-semibold text-[#c8507d] hover:underline">
              Sign In
            </Link>
          </p>

          <div className="mt-5 border-t border-[#d4b8c6]/35 pt-4 text-center">
            <Link
              to="/dashboard"
              className="text-xs font-medium text-[#6a4bc4] hover:underline"
            >
              Continue to Dashboard in local mode →
            </Link>
          </div>
        </form>
      </div>

      <p className="text-center text-xs text-[#7c7083]">
        She Shield · Calm personal safety assistant
      </p>
    </PageTransition>
  );
}

export default Signup;
