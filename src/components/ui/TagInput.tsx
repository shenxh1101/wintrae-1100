import { useState, useRef, type KeyboardEvent } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import Badge from "./Badge";

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  suggestions?: string[];
  className?: string;
  disabled?: boolean;
}

const TagInput = ({
  tags,
  onChange,
  placeholder = "输入标签后按 Enter 或逗号添加",
  suggestions = [],
  className,
  disabled = false,
}: TagInputProps) => {
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const addTag = (tag: string) => {
    const trimmed = tag.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed]);
    }
    setInputValue("");
  };

  const removeTag = (tagToRemove: string) => {
    onChange(tags.filter((t) => t !== tagToRemove));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (inputValue) {
        addTag(inputValue);
      }
    } else if (e.key === "Backspace" && !inputValue && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  };

  const availableSuggestions = suggestions.filter(
    (s) => !tags.includes(s) && s.toLowerCase().includes(inputValue.toLowerCase()),
  );

  return (
    <div className={cn("w-full", className)}>
      <div
        onClick={() => !disabled && inputRef.current?.focus()}
        className={cn(
          "flex flex-wrap items-center gap-2 min-h-[44px] p-2.5 rounded-xl border border-zinc-700 bg-zinc-900/50",
          "focus-within:border-accent-500/50 focus-within:ring-2 focus-within:ring-accent-500/20 transition-all",
          disabled && "opacity-50 cursor-not-allowed",
        )}
      >
        {tags.map((tag) => (
          <Badge
            key={tag}
            variant="accent"
            size="md"
            className="pr-1"
          >
            <span>{tag}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeTag(tag);
              }}
              disabled={disabled}
              className="ml-1 p-0.5 rounded-full hover:bg-accent-500/30 transition-colors disabled:cursor-not-allowed"
            >
              <X className="w-3 h-3" />
            </button>
          </Badge>
        ))}
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={tags.length === 0 ? placeholder : ""}
          disabled={disabled}
          className="flex-1 min-w-[120px] bg-transparent text-sm text-white placeholder:text-zinc-500 outline-none disabled:cursor-not-allowed"
        />
      </div>
      {availableSuggestions.length > 0 && inputValue && (
        <div className="mt-2 flex flex-wrap gap-2">
          <span className="text-xs text-zinc-500 self-center">建议：</span>
          {availableSuggestions.slice(0, 8).map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => addTag(suggestion)}
              disabled={disabled}
              className="px-2.5 py-1 text-xs rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700 hover:bg-zinc-700 hover:text-zinc-200 transition-colors disabled:cursor-not-allowed"
            >
              + {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

TagInput.displayName = "TagInput";

export default TagInput;
