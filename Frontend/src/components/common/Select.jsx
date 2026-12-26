import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

function Select({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder = "Select an option",
  error = "",
  disabled = false,
  required = false,
  className = "",
}) {
  const [open, setOpen] = useState(false);

  const selectRef = useRef(null);

  const selectedOption = options.find(
    (option) => String(option.value) === String(value),
  );

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (selectRef.current && !selectRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSelect = (option) => {
    onChange({
      target: {
        name,
        value: option.value,
      },
    });

    setOpen(false);
  };

  return (
    <div ref={selectRef} className={`relative w-full ${className}`}>
      {label && (
        <label
          htmlFor={name}
          className="mb-2 block text-sm font-medium text-slate-300"
        >
          {label}

          {required && <span className="ml-1 text-red-400">*</span>}
        </label>
      )}

      <button
        id={name}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((previous) => !previous)}
        className={`flex w-full items-center justify-between rounded-lg border bg-slate-950 px-4 py-2.5 text-left text-sm outline-none transition disabled:cursor-not-allowed disabled:opacity-60 ${
          error
            ? "border-red-500 focus:border-red-500"
            : "border-slate-700 hover:border-slate-600 focus:border-blue-500"
        }`}
      >
        <span className={selectedOption ? "text-white" : "text-slate-500"}>
          {selectedOption?.label || placeholder}
        </span>

        <ChevronDown
          size={18}
          className={`shrink-0 text-white-500 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && !disabled && (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-lg border border-slate-700 bg-slate-900 shadow-xl">
          <div className="custom-scrollbar max-h-60 overflow-y-auto">
            {options.length === 0 ? (
              <div className="px-4 py-3 text-sm text-slate-500">
                No options available.
              </div>
            ) : (
              options.map((option) => {
                const isSelected = String(option.value) === String(value);

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleSelect(option)}
                    className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition ${
                      isSelected
                        ? "bg-blue-600/20 text-blue-400"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                    }`}
                  >
                    <span>{option.label}</span>

                    {isSelected && <Check size={16} className="shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  );
}

export default Select;
