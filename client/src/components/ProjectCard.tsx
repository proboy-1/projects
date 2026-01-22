import { motion } from "framer-motion";
import { ShoppingCart, Package, Wrench, Coins } from "lucide-react";
import { type Project } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ProjectCardProps {
  project: Project;
  onPurchase: (project: Project) => void;
  isPurchasing: boolean;
  isAuthenticated: boolean;
}

export function ProjectCard({ project, onPurchase, isPurchasing, isAuthenticated }: ProjectCardProps) {
  const isTool = project.type === "tool";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      className="group relative flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-100 shadow-sm transition-all duration-300 hover:shadow-xl hover:border-primary/20"
    >
      {/* Image / Thumbnail Area */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        {project.imageUrl ? (
          <img
            src={project.imageUrl}
            alt={project.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
             {/* Fallback pattern */}
             <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]"></div>
             {isTool ? (
               <Wrench className="h-16 w-16 text-slate-300" />
             ) : (
               <Package className="h-16 w-16 text-slate-300" />
             )}
          </div>
        )}
        
        <div className="absolute left-4 top-4">
          <Badge 
            variant={isTool ? "secondary" : "default"}
            className={isTool ? "bg-white/90 text-slate-700 backdrop-blur" : "bg-primary/90 backdrop-blur"}
          >
            {isTool ? "Tool" : "Project"}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-xl font-bold text-slate-900 group-hover:text-primary transition-colors">
          {project.name}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-slate-500 flex-1">
          {project.description}
        </p>

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
          <div className="flex items-center gap-1.5 text-primary font-bold text-lg">
            <Coins className="h-5 w-5" />
            <span>{project.price.toLocaleString()}</span>
          </div>
          
          <Button
            onClick={() => onPurchase(project)}
            disabled={isPurchasing || !isAuthenticated}
            size="sm"
            className="rounded-lg shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 hover:shadow-primary/30 active:translate-y-0"
          >
            {isPurchasing ? "Processing..." : (
              <>
                <ShoppingCart className="mr-2 h-4 w-4" />
                Purchase
              </>
            )}
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
