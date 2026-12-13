import { FiShield } from "react-icons/fi";

function BrandMark({ size = "md" }) {
  const boxSize = size === "sm" ? "h-8 w-8 rounded-xl" : "h-10 w-10 rounded-2xl";
  const iconSize = size === "sm" ? "h-4 w-4" : "h-5 w-5";

  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`${boxSize} flex items-center justify-center bg-gradient-to-br from-[#f9dce8] via-[#ede7fb] to-[#e3f1fd] text-[#c8507d] shadow-sm border border-[#d4b8c6]/45`}
      >
        <FiShield className={iconSize} aria-hidden="true" />
      </span>
      <span className="text-lg font-bold tracking-tight text-[#2a212f]">
        She <span className="text-[#c8507d]">Shield</span>
      </span>
    </span>
  );
}

export default BrandMark;
