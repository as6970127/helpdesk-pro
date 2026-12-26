function Button({
  children,
  type = "button",
  variant = "primary",
  loading = false,
  disabled = false,
  onClick,
  className = "",
}) {
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-500",

    secondary: "bg-slate-800 text-slate-200 hover:bg-slate-700",

    danger: "bg-red-600 text-white hover:bg-red-500",

    success: "bg-green-600 text-white hover:bg-green-500",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`rounded-lg px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
    >
      {loading ? "Loading..." : children}
    </button>
  );
}

export default Button;
