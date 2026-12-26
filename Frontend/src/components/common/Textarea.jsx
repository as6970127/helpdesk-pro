function Textarea({
  label,
  name,
  value,
  onChange,
  placeholder = "",
  rows = 4,
  error = "",
  disabled = false,
}) {
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={name}
          className="mb-1.5 block text-sm font-medium text-slate-300"
        >
          {label}
        </label>
      )}

      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        disabled={disabled}
        className={`w-full rounded-lg border bg-slate-900 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 ${
          error
            ? "border-red-500 focus:border-red-500"
            : "border-slate-700 focus:border-blue-500"
        } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
      />

      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}

export default Textarea;
