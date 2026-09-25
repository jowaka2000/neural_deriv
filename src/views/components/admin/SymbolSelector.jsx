import { VOLATILITY_SYMBOLS } from "../../../utils/symbols";

export default function SymbolSelector({ selectedSymbols, onChange, label, helperText }) {
  const toggleSymbol = (code) => {
    if (selectedSymbols.includes(code)) {
      onChange(selectedSymbols.filter((s) => s !== code));
    } else {
      onChange([...selectedSymbols, code]);
    }
  };

  const toggleAll = () => {
    if (selectedSymbols.length === VOLATILITY_SYMBOLS.length) {
      onChange([]);
    } else {
      onChange(VOLATILITY_SYMBOLS.map((s) => s.code));
    }
  };

  const allSelected = selectedSymbols.length === VOLATILITY_SYMBOLS.length;

  return (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-2">
        <label className="block text-sm font-medium text-gray-700">
          {label} <span className="text-red-500">*</span>
        </label>
        <button
          type="button"
          onClick={toggleAll}
          className="text-xs font-semibold text-cyan-600 hover:text-cyan-800"
        >
          {allSelected ? "Deselect All" : "Select All"}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {VOLATILITY_SYMBOLS.map((sym) => {
          const isSelected = selectedSymbols.includes(sym.code);
          return (
            <div
              key={sym.code}
              onClick={() => toggleSymbol(sym.code)}
              className={`
                relative flex items-center p-3 rounded-xl border-2 cursor-pointer transition-all
                ${isSelected
                  ? "border-cyan-500 bg-cyan-50 text-cyan-800"
                  : "border-gray-200 hover:border-gray-300 bg-white text-gray-600"}
              `}
            >
              <div
                className={`w-5 h-5 rounded border flex items-center justify-center mr-3 transition-colors
                  ${isSelected ? "border-cyan-500 bg-cyan-500" : "border-gray-300 bg-white"}
                `}
              >
                {isSelected && (
                  <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate">{sym.name}</div>
                <div className="text-xs opacity-70 font-mono truncate">{sym.code}</div>
              </div>
              {isSelected && (
                <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-cyan-500"></div>
              )}
            </div>
          );
        })}
      </div>
      {helperText && <p className="text-xs text-gray-400 mt-2">{helperText}</p>}
    </div>
  );
}