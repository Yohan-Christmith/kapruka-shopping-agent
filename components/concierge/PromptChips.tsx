"use client";

interface Props {
  chips: string[];
  onSelect: (text: string) => void;
}

export function PromptChips({ chips, onSelect }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto px-4 pb-2 scrollbar-none">
      {chips.map((chip) => (
        <button
          key={chip}
          type="button"
          onClick={() => onSelect(chip)}
          className="shrink-0 rounded-full border border-kapruka-purple/30 px-4 py-1.5 text-sm text-kapruka-purple hover:bg-kapruka-gold/30"
        >
          {chip}
        </button>
      ))}
    </div>
  );
}
