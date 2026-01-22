import { 
  useMe, 
  useAdminUsers, 
  useUpdateUser, 
  useAdminProjects,
  useProjects
} from "@/hooks/use-marketplace";
import { 
  Users, 
  Package, 
  Coins as CoinsIcon, 
  Shield, 
  Trash2, 
  Edit, 
  Plus,
  ArrowLeft,
  Loader2
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { data: me, isLoading: meLoading } = useMe();
  const { data: users, isLoading: usersLoading } = useAdminUsers();
  const { data: projects, isLoading: projectsLoading } = useProjects();
  const { mutate: updateUser } = useUpdateUser();
  const { createMutation, updateMutation, deleteMutation } = useAdminProjects();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<"users" | "projects">("users");
  const [editingUser, setEditingUser] = useState<any>(null);
  const [editingProject, setEditingProject] = useState<any>(null);
  const [isAddingProject, setIsAddingProject] = useState(false);

  if (meLoading) return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  if (!me || (!me.isAdmin && me.discordId !== "1106875649785860206")) {
    setLocation("/");
    return null;
  }

  const handleUpdateUser = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({ id: editingUser.discordId, updates: editingUser }, {
      onSuccess: () => {
        toast({ title: "User updated successfully" });
        setEditingUser(null);
      }
    });
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProject) {
      updateMutation.mutate({ id: editingProject._id, data: editingProject }, {
        onSuccess: () => {
          toast({ title: "Project updated" });
          setEditingProject(null);
          setIsAddingProject(false);
        }
      });
    } else {
      createMutation.mutate(editingProject as any, {
        onSuccess: () => {
          toast({ title: "Project created" });
          setEditingProject(null);
          setIsAddingProject(false);
        }
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Market
              </Button>
            </Link>
            <div className="h-6 w-[1px] bg-slate-200" />
            <h1 className="text-xl font-bold font-display flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Admin Panel
            </h1>
          </div>
          <div className="flex gap-2">
            <Button 
              variant={activeTab === "users" ? "default" : "ghost"} 
              size="sm"
              onClick={() => setActiveTab("users")}
              className="gap-2"
            >
              <Users className="h-4 w-4" />
              Users
            </Button>
            <Button 
              variant={activeTab === "projects" ? "default" : "ghost"} 
              size="sm"
              onClick={() => setActiveTab("projects")}
              className="gap-2"
            >
              <Package className="h-4 w-4" />
              Projects
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {activeTab === "users" ? (
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
            </CardHeader>
            <CardContent>
              {usersLoading ? <Loader2 className="h-8 w-8 animate-spin mx-auto" /> : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Discord ID</TableHead>
                      <TableHead>Coins</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users?.map((u: any) => (
                      <TableRow key={u.discordId}>
                        <TableCell className="font-medium">{u.username}</TableCell>
                        <TableCell className="text-slate-500 font-mono text-xs">{u.discordId}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <CoinsIcon className="h-3 w-3 text-primary" />
                            {u.coins.toLocaleString()}
                          </div>
                        </TableCell>
                        <TableCell>
                          {u.isAdmin ? <Badge className="bg-primary/10 text-primary border-primary/20">Admin</Badge> : <Badge variant="outline">User</Badge>}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => setEditingUser(u)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Project Management</CardTitle>
              <Button onClick={() => { setEditingProject(null); setIsAddingProject(true); }} className="gap-2">
                <Plus className="h-4 w-4" /> Add Project
              </Button>
            </CardHeader>
            <CardContent>
              {projectsLoading ? <Loader2 className="h-8 w-8 animate-spin mx-auto" /> : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Project</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Sales</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {projects?.map((p: any) => (
                      <TableRow key={p._id}>
                        <TableCell className="font-medium">{p.name}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="capitalize">{p.type}</Badge>
                        </TableCell>
                        <TableCell>{p.price.toLocaleString()} Coins</TableCell>
                        <TableCell>{p.sales}</TableCell>
                        <TableCell className="text-right flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => { setEditingProject(p); setIsAddingProject(true); }}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-destructive" onClick={() => deleteMutation.mutate(p._id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        )}
      </main>

      {/* Edit User Dialog */}
      <Dialog open={!!editingUser} onOpenChange={(o) => !o && setEditingUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User: {editingUser?.username}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateUser} className="space-y-4">
            <div className="space-y-2">
              <Label>Coins Balance</Label>
              <Input 
                type="number" 
                value={editingUser?.coins || 0} 
                onChange={(e) => setEditingUser({ ...editingUser, coins: Number(e.target.value) })} 
              />
            </div>
            <div className="flex items-center space-x-2">
              <input 
                type="checkbox" 
                id="isAdmin" 
                checked={editingUser?.isAdmin || false} 
                onChange={(e) => setEditingUser({ ...editingUser, isAdmin: e.target.checked })} 
              />
              <Label htmlFor="isAdmin">Grant Administrator Access</Label>
            </div>
            <DialogFooter>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Project Add/Edit Dialog */}
      <Dialog open={isAddingProject} onOpenChange={(o) => !o && setIsAddingProject(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingProject ? "Edit Project" : "Add New Project"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveProject} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input required value={editingProject?.name || ""} onChange={(e) => setEditingProject({ ...editingProject, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={editingProject?.type || "project"} onValueChange={(v) => setEditingProject({ ...editingProject, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="project">Project</SelectItem>
                    <SelectItem value="tool">Tool</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Price (Coins)</Label>
              <Input type="number" required value={editingProject?.price || 0} onChange={(e) => setEditingProject({ ...editingProject, price: Number(e.target.value) })} />
            </div>
            <div className="space-y-2">
              <Label>Image URL</Label>
              <Input value={editingProject?.imageUrl || ""} onChange={(e) => setEditingProject({ ...editingProject, imageUrl: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea required value={editingProject?.description || ""} onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })} />
            </div>
            <DialogFooter>
              <Button type="submit">{editingProject ? "Update" : "Create"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}