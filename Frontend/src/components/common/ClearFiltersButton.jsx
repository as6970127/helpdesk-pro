function ClearFiltersButton({
  onClick,
  disabled = false,
  label = "Clear Filters",
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="text-sm font-medium text-slate-400 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
    >
      {label}
    </button>
  );
}

export default ClearFiltersButton;
