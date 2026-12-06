import { useState } from "react";

const InputField = ({ field, label, icon: Icon, formData, handleChange }) => {
  const [isFocused, setIsFocused] = useState(false);

  const getInputClasses = (isTextArea = false) => {
    const baseClasses =
      "w-full p-3.5 rounded-lg bg-[#0F172A] border text-[#F8FAFC] placeholder-transparent focus:outline-none transition-colors duration-150 peer";
    const borderClasses = isFocused
      ? "border-[#0284C7]"
      : "border-[#475569]/60 hover:border-[#64748B]";

    return `${baseClasses} ${borderClasses} ${isTextArea ? "h-48 pt-10" : "pl-11"}`;
  };

  return (
    <div className="relative w-full">
      <div className="absolute left-3.5 top-3.5 flex items-center gap-2 text-[#64748B]">
        <Icon className="w-4 h-4" strokeWidth={1.5} />
        <label
          htmlFor={field}
          className="text-xs text-[#94A3B8]"
        >
          {label}
        </label>
      </div>

      {field === "message" ? (
        <textarea
          id={field}
          name={field}
          placeholder={label}
          value={formData[field]}
          onChange={handleChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={getInputClasses(true)}
          required
        />
      ) : (
        <input
          id={field}
          type={field === "email" ? "email" : "text"}
          name={field}
          placeholder={label}
          value={formData[field]}
          onChange={handleChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={getInputClasses()}
          required
        />
      )}
    </div>
  );
};

export default InputField;
