import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchBar({ value, onChange, placeholder = "Search for projects..." }: SearchBarProps) {
  return (
    <div className="relative w-full max-w-2xl mx-auto group">
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary/30 to-accent/30 opacity-0 blur-xl transition-opacity duration-500 group-hover:opacity-100" />
      
      <div className="relative flex items-center rounded-2xl bg-white p-2 shadow-lg ring-1 ring-slate-200 transition-shadow focus-within:ring-2 focus-within:ring-primary/50 focus-within:shadow-xl">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 text-slate-400 transition-colors group-focus-within:bg-primary/10 group-focus-within:text-primary">
          <Search className="h-6 w-6" />
        </div>
        
        <Input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-12 border-none bg-transparent px-4 text-lg text-slate-900 placeholder:text-slate-400 focus-visible:ring-0 focus-visible:ring-offset-0"
        />
        
        {value && (
          <button
            onClick={() => onChange("")}
            className="mr-2 rounded-full p-2 text-xs font-medium text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
