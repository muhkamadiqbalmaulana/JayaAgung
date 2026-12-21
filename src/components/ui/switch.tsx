"use client";

export function Switch({
  checked, onChange, label, disabled,
}: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="relative flex h-11 w-11 shrink-0 items-center justify-center disabled:opacity-50"
    >
      <span className={`relative h-[26px] w-[44px] rounded-full transition-colors duration-200 ${checked ? "bg-wa" : "bg-[#CDBFB1]"}`}>
        <span className={`absolute top-[3px] h-5 w-5 rounded-full bg-white shadow transition-all duration-200 ${checked ? "left-[21px]" : "left-[3px]"}`} />
      </span>
    </button>
  );
}
