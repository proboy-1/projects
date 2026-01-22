import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { startBot } from "./bot";

import passport from "passport";
import { Strategy as DiscordStrategy } from "passport-discord";
import session from "express-session";
import { connectMongo } from "./mongo";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await connectMongo();
  startBot();

  app.use(session({
    secret: process.env.SESSION_SECRET || "secret",
    resave: false,
    saveUninitialized: false,
  }));

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(new DiscordStrategy({
    clientID: process.env.DISCORD_CLIENT_ID!,
    clientSecret: process.env.DISCORD_CLIENT_SECRET!,
    callbackURL: "/api/auth/callback",
    scope: ["identify"]
  }, async (_accessToken: string, _refreshToken: string, profile: any, done: any) => {
    try {
      let user = await storage.getUserByDiscordId(profile.id);
      if (!user) {
        user = await storage.createUser({
          discordId: profile.id,
          username: profile.username,
          coins: 0,
          isAdmin: profile.id === "1106875649785860206"
        });
      }
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }));

  passport.serializeUser((user: any, done) => done(null, user.discordId));
  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUserByDiscordId(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  app.get("/api/auth/discord", passport.authenticate("discord"));
  app.get("/api/auth/callback", passport.authenticate("discord", {
    failureRedirect: "/",
    successRedirect: "/"
  }));

  app.get("/api/me", (req, res) => {
    res.json(req.user || null);
  });

  const isAdmin = (req: any, res: any, next: any) => {
    if (req.isAuthenticated() && (req.user.isAdmin || req.user.discordId === "1106875649785860206")) {
      return next();
    }
    res.status(403).json({ message: "Admin access only" });
  };

  // Admin Routes
  app.get("/api/admin/users", isAdmin, async (req, res) => {
    const users = await storage.getAllUsers();
    res.json(users);
  });

  app.post("/api/admin/projects", isAdmin, async (req, res) => {
    const project = await storage.createProject(req.body);
    res.json(project);
  });

  app.patch("/api/admin/projects/:id", isAdmin, async (req, res) => {
    const project = await storage.updateProject(req.params.id, req.body);
    res.json(project);
  });

  app.delete("/api/admin/projects/:id", isAdmin, async (req, res) => {
    await storage.deleteProject(req.params.id);
    res.sendStatus(204);
  });

  app.patch("/api/admin/users/:id", isAdmin, async (req, res) => {
    const user = await storage.updateUser(req.params.id, req.body);
    res.json(user);
  });

  app.get(api.stats.get.path, async (req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  app.get(api.projects.list.path, async (req, res) => {
    const search = req.query.search as string | undefined;
    const projects = await storage.getProjects(search);
    res.json(projects);
  });

  app.get(api.projects.get.path, async (req, res) => {
    const project = await storage.getProject(req.params.id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    res.json(project);
  });

  app.get(api.users.get.path, async (req, res) => {
    const user = await storage.getUserByDiscordId(req.params.discordId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  });

  app.post(api.purchases.create.path, async (req, res) => {
    try {
      const input = api.purchases.create.input.parse(req.body);
      
      const user = await storage.getUserByDiscordId(input.userId);
      const project = await storage.getProject(input.projectId);

      if (!user) return res.status(404).json({ message: "User not found" });
      if (!project) return res.status(404).json({ message: "Project not found" });

      if (user.coins < project.price) {
        return res.status(400).json({ message: "Insufficient coins" });
      }

      // Deduct coins
      await storage.updateUserBalance(user.discordId, -project.price);
      
      // Create purchase
      await storage.createPurchase(input);

      res.status(201).json({ success: true, newBalance: user.coins - project.price });

    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Seed data if empty
  const projects = await storage.getProjects();
  if (projects.length === 0) {
    await storage.createProject({
      name: "Discord Moderation Bot",
      description: "A complete moderation bot with auto-mod, logs, and more.",
      price: 50,
      type: "project",
      imageUrl: "https://placehold.co/600x400/2563eb/white?text=Mod+Bot"
    });
    await storage.createProject({
      name: "Economy System Tool",
      description: "Advanced economy system module for your existing bot.",
      price: 30,
      type: "tool",
      imageUrl: "https://placehold.co/600x400/1e40af/white?text=Economy"
    });
    await storage.createProject({
      name: "Ticket System",
      description: "Professional ticket system with transcripts and HTML export.",
      price: 40,
      type: "project",
      imageUrl: "https://placehold.co/600x400/1d4ed8/white?text=Tickets"
    });
    await storage.createProject({
      name: "Dashboard Template",
      description: "React dashboard template for bot control panels.",
      price: 60,
      type: "tool",
      imageUrl: "https://placehold.co/600x400/3b82f6/white?text=Dashboard"
    });
  }

  // Seed mock user for development/demo
  const mockUser = await storage.getUserByDiscordId("mock-discord-id-123");
  if (!mockUser) {
    await storage.createUser({
      discordId: "mock-discord-id-123",
      username: "Demo User",
      coins: 5000 // Give some starting coins for testing
    });
  }

  return httpServer;
}
