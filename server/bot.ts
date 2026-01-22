import { Client, GatewayIntentBits, REST, Routes, Events } from "discord.js";
import { storage } from "./storage";

// Constants
const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.DISCORD_CLIENT_ID;
// const GUILD_ID = process.env.DISCORD_GUILD_ID;
const CONFIRMATION_BOT_ID = process.env.CONFIRMATION_BOT_ID || "282859044593598464"; // Defaulting to ProBot ID for example
const ADMIN_USER_ID = process.env.ADMIN_USER_ID || "MY_ID"; 

export const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const commands = [
  {
    name: 'buy',
    description: 'Purchase coins',
    options: [
      {
        name: 'amount',
        type: 4, // Integer
        description: 'Amount of coins to buy',
        required: true,
      }
    ]
  }
];

export async function startBot() {
  if (!DISCORD_TOKEN) {
    console.log("Skipping Discord bot startup: DISCORD_TOKEN not set");
    return;
  }

  try {
    const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);
    
    // Register commands
    if (CLIENT_ID) {
      console.log('Refreshing application (/) commands.');
      // Use applicationCommands for global (takes time) or guild commands for dev
      await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands });
    }

    client.on(Events.InteractionCreate, async interaction => {
      if (!interaction.isChatInputCommand()) return;

      if (interaction.commandName === 'buy') {
        const amount = interaction.options.getInteger('amount', true);
        if (amount <= 0) {
          await interaction.reply({ content: 'Amount must be positive.', ephemeral: true });
          return;
        }

        const price = amount * 2000;
        const totalToSend = Math.floor(price * (20) / (19) + 1);
        const userId = ADMIN_USER_ID;

        const message = `C ${userId} ${totalToSend} ${amount}`;
        await interaction.reply({ content: message, ephemeral: true });
      }
    });

    client.on(Events.MessageCreate, async message => {
      // Check if message is from the confirmation bot
      // And mentions the recipient (us)
      
      // We accept messages from the specific bot ID
      if (CONFIRMATION_BOT_ID && message.author.id !== CONFIRMATION_BOT_ID) return;

      // Pattern: **:moneybag: | {username}, has transferred ${pricewithouttax} to <@!myid> **
      // Example: **:moneybag: | User123, has transferred $40000 to <@!987654321> **
      
      // 1. Check if we are the recipient
      // Recipient format might be <@!ID> or <@ID> or just name
      // User specified: "... to <@!myid> **"
      if (!message.content.includes(`<@!${ADMIN_USER_ID}>`) && !message.content.includes(`<@${ADMIN_USER_ID}>`)) {
        // Maybe recipient is not us
        return;
      }

      // 2. Extract amount
      // Regex to find "$NUMBER" or just number
      const amountMatch = message.content.match(/transferred\s+\$([\d,]+)/) || message.content.match(/transferred\s+([\d,]+)/);
      if (!amountMatch) return;

      const priceWithoutTax = parseInt(amountMatch[1].replace(/,/g, ''));
      if (isNaN(priceWithoutTax)) return;

      // 3. Extract username/sender
      // Pattern: "| {username}, has"
      const userMatch = message.content.match(/\|\s+(.*?),\s+has/);
      if (!userMatch) return;

      const username = userMatch[1];

      // 4. Calculate coins
      // coins = price / 2000
      const coins = Math.floor(priceWithoutTax / 2000);

      if (coins > 0) {
        // 5. Update DB
        // We need to find the user. 
        // Problem: We only have username from the message. 
        // If the user hasn't registered/interacted before, we might not have them.
        // However, if they used /buy, we can't link that interaction to this message easily unless we track state.
        // But for this requirement, let's assume we can try to find/create user by username or wait...
        // The user ID in our DB is discordId.
        // The confirmation message gives us a username.
        // We can try to resolve the username to an ID via client.users.cache or fetch?
        // Or we rely on the user having previously registered.
        
        // Strategy: Search DB by username? Schema has username.
        // But discord usernames are not unique globally anymore (unless legacy), handled etc.
        // ProBot usually uses the display name or username.
        
        // Ideally, we should parse the Mention of the sender if ProBot includes it.
        // If ProBot text is just plain username, it's brittle.
        // BUT, if the user sent the command `C ...`, ProBot usually replies to THAT user?
        // Or if the user executed `/buy`, we don't know who transferred.
        
        // Let's try to find user by username in our DB (assuming they exist).
        // If multiple users have same username, this is an issue.
        // For MVP, let's implement finding by username.
        
        try {
          // Find user in our DB
          // We need a method to get user by username
          // Currently we have `getUserByDiscordId`.
          // Let's just create a user if we can find their ID via Discord API.
          
          // Try to find the user in the guild
          if (message.guild) {
             const members = await message.guild.members.fetch({ query: username, limit: 1 });
             const member = members.first();
             if (member) {
               let user = await storage.getUserByDiscordId(member.id);
               if (!user) {
                 user = await storage.createUser({
                   discordId: member.id,
                   username: member.user.username,
                   coins: 0
                 });
               }
               
               await storage.updateUserBalance(member.id, coins);
               await message.channel.send(`Verified! Added ${coins} coins to <@${member.id}>.`);
               return;
             }
          }
          
          // Fallback if we can't find member
          console.log(`Could not verify user ${username} for deposit of ${coins} coins.`);
        } catch (e) {
          console.error("Error processing deposit:", e);
        }
      }
    });

    await client.login(DISCORD_TOKEN);
    console.log(`Logged in as ${client.user?.tag}`);
  } catch (error) {
    console.error("Failed to start bot:", error);
  }
}
