import React from "react";

export default function LoadingIcon({ label = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 text-gray-300">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20" />
        <div className="absolute inset-0 rounded-full border-4 border-t-indigo-500 animate-spin" />
      </div>
      {label ? <span className="text-sm font-medium">{label}</span> : null}
    </div>
  );
}
