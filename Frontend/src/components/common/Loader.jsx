import { LoaderCircle } from "lucide-react";

function Loader({ size = "md", text = "Loading..." }) {
  const sizes = {
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-8 w-8",
  };

  return (
    <div className="flex items-center justify-center gap-3 py-8">
      <LoaderCircle className={`${sizes[size]} animate-spin text-blue-500`} />

      {text && <span className="text-sm text-slate-400">{text}</span>}
    </div>
  );
}

export default Loader;
