import { useState } from "react";
import { useProjects, useStats, usePurchaseProject, useMe } from "@/hooks/use-marketplace";
import { StatsCard } from "@/components/StatsCard";
import { ProjectCard } from "@/components/ProjectCard";
import { SearchBar } from "@/components/SearchBar";
import { 
  Rocket, 
  Wrench, 
  Users, 
  Wallet,
  Loader2,
  AlertCircle,
  Coins,
  Package,
  Shield,
  LogIn
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { type Project } from "@shared/schema";
import { motion } from "framer-motion";
import { Link } from "wouter";

export default function Home() {
  const [search, setSearch] = useState("");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  
  const { data: stats, isLoading: statsLoading } = useStats();
  const { data: projects, isLoading: projectsLoading } = useProjects(search);
  const { data: user, isLoading: userLoading } = useMe();
  const { mutate: purchase, isPending: isPurchasing } = usePurchaseProject();
  const { toast } = useToast();

  const handlePurchaseClick = (project: Project) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please login with Discord to make purchases.",
        variant: "destructive",
      });
      return;
    }
    
    if (user.coins < project.price) {
      toast({
        title: "Insufficient Funds",
        description: `You need ${project.price - user.coins} more coins to purchase this item.`,
        variant: "destructive",
      });
      return;
    }
    
    setSelectedProject(project);
  };

  const confirmPurchase = () => {
    if (!selectedProject || !user) return;

    purchase(
      { userId: user.discordId, projectId: selectedProject.id as any },
      {
        onSuccess: () => {
          toast({
            title: "Purchase Successful!",
            description: `You have purchased ${selectedProject.name}.`,
          });
          setSelectedProject(null);
        },
        onError: (error) => {
          toast({
            title: "Purchase Failed",
            description: error.message,
            variant: "destructive",
          });
        }
      }
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Background decoration */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-gradient-to-b from-blue-50/80 to-transparent opacity-60" />
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-primary/5 blur-[100px]" />
        <div className="absolute top-[10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-accent/5 blur-[100px]" />
      </div>

      <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-primary p-2 text-white">
              <Rocket className="h-5 w-5" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-slate-900">
              DevMarket
            </span>
          </div>

          <div className="flex items-center gap-4">
            {userLoading ? (
              <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
            ) : user ? (
              <>
                {(user.isAdmin || user.discordId === "1106875649785860206") && (
                  <Link href="/admin">
                    <Button variant="ghost" size="sm" className="gap-2 text-slate-600 hover:text-primary">
                      <Shield className="h-4 w-4" />
                      <span className="hidden sm:inline">Admin</span>
                    </Button>
                  </Link>
                )}
                <div className="flex items-center gap-2 rounded-full bg-slate-100 px-4 py-1.5 border border-slate-200">
                  <Wallet className="h-4 w-4 text-primary" />
                  <span className="font-bold text-slate-700">{user.coins.toLocaleString()} Coins</span>
                </div>
              </>
            ) : (
              <a href="/api/auth/discord">
                <Button variant="default" size="sm" className="gap-2 shadow-lg shadow-primary/20">
                  <LogIn className="h-4 w-4" />
                  Login with Discord
                </Button>
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <section className="mb-16 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl md:text-6xl"
          >
            Premium Resources for <span className="text-primary">Developers</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mx-auto mt-6 max-w-2xl text-lg text-slate-600"
          >
            Discover high-quality projects and tools to accelerate your development workflow. 
            Purchase instantly with your Discord coins.
          </motion.p>
        </section>

        {/* Stats Grid */}
        <section className="mb-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {statsLoading ? (
            Array(3).fill(0).map((_, i) => (
              <div key={i} className="h-40 animate-pulse rounded-2xl bg-white shadow-sm" />
            ))
          ) : (
            <>
              <StatsCard
                title="Available Projects"
                value={stats?.projects || 0}
                icon={Package} // Using Package from lucide imported as generic
                description="Ready to deploy"
                colorClass="bg-blue-500 text-white"
                delay={0.1}
              />
              <StatsCard
                title="Developer Tools"
                value={stats?.tools || 0}
                icon={Wrench}
                description="Enhance productivity"
                colorClass="bg-indigo-500 text-white"
                delay={0.2}
              />
              <StatsCard
                title="Happy Clients"
                value={stats?.purchases || 0}
                icon={Users}
                description="Successful transactions"
                colorClass="bg-emerald-500 text-white"
                delay={0.3}
              />
            </>
          )}
        </section>

        {/* Search Section */}
        <section className="mb-12">
          <SearchBar value={search} onChange={setSearch} />
        </section>

        {/* Projects Grid */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-slate-900">Featured Items</h2>
            <div className="text-sm text-slate-500">
              Showing {projects?.length || 0} results
            </div>
          </div>

          {projectsLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : projects?.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="rounded-full bg-slate-100 p-4 mb-4">
                <AlertCircle className="h-8 w-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">No projects found</h3>
              <p className="text-slate-500">Try adjusting your search terms.</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {projects?.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onPurchase={handlePurchaseClick}
                  isPurchasing={isPurchasing}
                  isAuthenticated={!!user}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Purchase Confirmation Dialog */}
      <Dialog open={!!selectedProject} onOpenChange={(open) => !open && setSelectedProject(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Purchase</DialogTitle>
            <DialogDescription>
              Are you sure you want to purchase <span className="font-bold text-slate-900">{selectedProject?.name}</span>?
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4 border border-slate-100 my-4">
            <span className="text-sm text-slate-500">Total Price</span>
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Coins className="h-4 w-4 text-primary" />
              {selectedProject?.price.toLocaleString()}
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setSelectedProject(null)}
              disabled={isPurchasing}
            >
              Cancel
            </Button>
            <Button
              onClick={confirmPurchase}
              disabled={isPurchasing}
              className="bg-primary hover:bg-primary/90"
            >
              {isPurchasing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirm Purchase
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
