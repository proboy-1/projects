import mongoose from "mongoose";

if (!process.env.MONGODB_URI) {
  throw new Error("MONGODB_URI must be set");
}

export async function connectMongo() {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("MONGODB_URI is undefined");
    await mongoose.connect(uri);
    console.log("Connected to MongoDB");
  } catch (err) {
    console.error("MongoDB connection error:", err);
  }
}

const userSchema = new mongoose.Schema({
  discordId: { type: String, required: true, unique: true },
  username: { type: String, required: true },
  coins: { type: Number, default: 0 },
  isAdmin: { type: Boolean, default: false },
});

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  type: { type: String, enum: ["project", "tool"], required: true },
  sales: { type: Number, default: 0 },
  imageUrl: String,
});

const purchaseSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  createdAt: { type: Date, default: Date.now },
});

export const MongoUser = mongoose.model("User", userSchema);
export const MongoProject = mongoose.model("Project", projectSchema);
export const MongoPurchase = mongoose.model("Purchase", purchaseSchema);
