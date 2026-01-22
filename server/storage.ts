import { type User, type Project, type Purchase } from "@shared/schema";
import { MongoUser, MongoProject, MongoPurchase } from "./mongo";

export interface IStorage {
  getUserByDiscordId(discordId: string): Promise<any>;
  createUser(user: any): Promise<any>;
  updateUser(discordId: string, updates: any): Promise<any>;
  getAllUsers(): Promise<any[]>;
  
  getProjects(search?: string): Promise<any[]>;
  getProject(id: string): Promise<any>;
  createProject(project: any): Promise<any>;
  updateProject(id: string, updates: any): Promise<any>;
  deleteProject(id: string): Promise<void>;

  createPurchase(purchase: any): Promise<any>;
  getStats(): Promise<{ projects: number; tools: number; purchases: number }>;
}

export class MongoStorage implements IStorage {
  async getUserByDiscordId(discordId: string) {
    return await MongoUser.findOne({ discordId });
  }

  async createUser(user: any) {
    const newUser = new MongoUser(user);
    return await newUser.save();
  }

  async updateUser(discordId: string, updates: any) {
    return await MongoUser.findOneAndUpdate({ discordId }, updates, { new: true });
  }

  async updateUserBalance(discordId: string, amountToAdd: number) {
    const user = await this.getUserByDiscordId(discordId);
    if (!user) throw new Error("User not found");
    return await MongoUser.findOneAndUpdate(
      { discordId },
      { $inc: { coins: amountToAdd } },
      { new: true }
    );
  }

  async getAllUsers() {
    return await MongoUser.find({});
  }

  async getProjects(search?: string) {
    const query = search ? {
      $or: [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ]
    } : {};
    return await MongoProject.find(query);
  }

  async getProject(id: string) {
    return await MongoProject.findById(id);
  }

  async createProject(project: any) {
    const newProject = new MongoProject(project);
    return await newProject.save();
  }

  async updateProject(id: string, updates: any) {
    return await MongoProject.findByIdAndUpdate(id, updates, { new: true });
  }

  async deleteProject(id: string) {
    await MongoProject.findByIdAndDelete(id);
  }

  async createPurchase(purchase: any) {
    const newPurchase = new MongoPurchase(purchase);
    const saved = await newPurchase.save();
    await MongoProject.findByIdAndUpdate(purchase.projectId, { $inc: { sales: 1 } });
    return saved;
  }

  async getStats() {
    const projectsCount = await MongoProject.countDocuments({ type: "project" });
    const toolsCount = await MongoProject.countDocuments({ type: "tool" });
    const purchasesCount = await MongoPurchase.countDocuments({});
    return { projects: projectsCount, tools: toolsCount, purchases: purchasesCount };
  }
}

export const storage = new MongoStorage();
