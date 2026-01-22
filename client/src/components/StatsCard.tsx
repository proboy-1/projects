import { motion } from "framer-motion";
import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  description: string;
  colorClass: string;
  delay?: number;
}

export function StatsCard({ 
  title, 
  value, 
  icon: Icon, 
  description, 
  colorClass,
  delay = 0 
}: StatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      className={cn(
        "relative overflow-hidden rounded-2xl p-6 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl bg-white border border-slate-100",
        "group"
      )}
    >
      <div className={cn("absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-10 transition-transform group-hover:scale-150", colorClass)} />
      
      <div className="relative z-10 flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground font-sans uppercase tracking-wider">{title}</p>
          <h3 className="mt-2 font-display text-4xl font-bold text-slate-900 tracking-tight">
            {value}
          </h3>
          <p className="mt-1 text-sm text-slate-500 font-medium">
            {description}
          </p>
        </div>
        <div className={cn("rounded-xl p-3 shadow-sm", colorClass.replace("bg-", "bg-opacity-10 bg-"))}>
          <Icon className={cn("h-6 w-6", colorClass.replace("bg-", "text-"))} />
        </div>
      </div>
    </motion.div>
  );
}
