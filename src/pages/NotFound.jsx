import { Link } from "react-router-dom";
import BrandMark from "../components/BrandMark.jsx";

function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      <BrandMark />
      <p className="mt-8 text-6xl font-bold text-[#c8507d]">404</p>
      <h1 className="font-display mt-3 text-2xl font-semibold text-[#2a212f]">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#5d5164]">
        The page you requested isn&apos;t here. Return home or jump straight to your safety dashboard.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          to="/"
          className="rounded-xl bg-[#c8507d] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#b23f6a]"
        >
          Back to Home
        </Link>
        <Link
          to="/emergency"
          className="rounded-xl border border-[#d4b8c6]/60 bg-white px-5 py-2.5 text-sm font-semibold text-[#2a212f]"
        >
          Emergency SOS
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
