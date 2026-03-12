import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import multer from "multer";
import db from "./server/db";

// Ensure upload directory exists
const uploadDir = path.join(process.cwd(), 'data', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to parse JSON bodies
  app.use(express.json());

  // Serve uploaded files
  app.use('/uploads', express.static(uploadDir));

  // --- API Routes ---

  app.post('/api/upload', upload.single('avatar'), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    res.json({ url: `/uploads/${req.file.filename}` });
  });

  // Get all players
  app.get("/api/players", (req, res) => {
    try {
      const players = db.prepare("SELECT * FROM players ORDER BY id ASC").all();
      res.json(players);
    } catch (error) {
      console.error("Error fetching players:", error);
      res.status(500).json({ error: "Failed to fetch players" });
    }
  });

  // Add a new player
  app.post("/api/players", (req, res) => {
    const { name, color, avatar } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Name is required" });
    }
    
    try {
      const stmt = db.prepare("INSERT INTO players (name, color, avatar) VALUES (?, ?, ?)");
      const info = stmt.run(name, color || '#ffffff', avatar || null);
      
      const newPlayer = db.prepare("SELECT * FROM players WHERE id = ?").get(info.lastInsertRowid);
      res.status(201).json(newPlayer);
    } catch (error) {
      console.error("Error adding player:", error);
      res.status(500).json({ error: "Failed to add player" });
    }
  });

  // Get game state
  app.get("/api/game", (req, res) => {
    try {
      const state = db.prepare("SELECT * FROM game_state WHERE id = 1").get();
      res.json(state);
    } catch (error) {
      console.error("Error fetching game state:", error);
      res.status(500).json({ error: "Failed to fetch game state" });
    }
  });

  // Get owned properties
  app.get("/api/properties", (req, res) => {
    try {
      const properties = db.prepare("SELECT * FROM owned_properties").all();
      res.json(properties);
    } catch (error) {
      console.error("Error fetching properties:", error);
      res.status(500).json({ error: "Failed to fetch properties" });
    }
  });

  // Buy a property
  app.post("/api/properties/buy", (req, res) => {
    const { space_index, player_id, price } = req.body;
    try {
      db.transaction(() => {
        // Deduct money
        db.prepare("UPDATE players SET score = score - ? WHERE id = ?").run(price, player_id);
        // Insert ownership
        db.prepare("INSERT INTO owned_properties (space_index, owner_id) VALUES (?, ?)").run(space_index, player_id);
      })();
      res.json({ success: true });
    } catch (error) {
      console.error("Error buying property:", error);
      res.status(500).json({ error: "Failed to buy property" });
    }
  });

  // Pay rent
  app.post("/api/properties/rent", (req, res) => {
    const { from_player_id, to_player_id, amount } = req.body;
    try {
      db.transaction(() => {
        db.prepare("UPDATE players SET score = score - ? WHERE id = ?").run(amount, from_player_id);
        db.prepare("UPDATE players SET score = score + ? WHERE id = ?").run(amount, to_player_id);
      })();
      res.json({ success: true });
    } catch (error) {
      console.error("Error paying rent:", error);
      res.status(500).json({ error: "Failed to pay rent" });
    }
  });

  // Update game state
  app.put("/api/game", (req, res) => {
    const { status, current_turn_player_id } = req.body;
    
    try {
      const stmt = db.prepare(`
        UPDATE game_state 
        SET status = COALESCE(?, status), 
            current_turn_player_id = COALESCE(?, current_turn_player_id),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = 1
      `);
      stmt.run(status, current_turn_player_id);
      
      const updatedState = db.prepare("SELECT * FROM game_state WHERE id = 1").get();
      res.json(updatedState);
    } catch (error) {
      console.error("Error updating game state:", error);
      res.status(500).json({ error: "Failed to update game state" });
    }
  });

  // Update a player
  app.put("/api/players/:id", (req, res) => {
    const { score, position, in_jail } = req.body;
    try {
      const stmt = db.prepare(`
        UPDATE players 
        SET score = COALESCE(?, score),
            position = COALESCE(?, position),
            in_jail = COALESCE(?, in_jail)
        WHERE id = ?
      `);
      stmt.run(score, position, in_jail, req.params.id);
      
      const updatedPlayer = db.prepare("SELECT * FROM players WHERE id = ?").get(req.params.id);
      res.json(updatedPlayer);
    } catch (error) {
      console.error("Error updating player:", error);
      res.status(500).json({ error: "Failed to update player" });
    }
  });

  // Adjust player score relatively
  app.post("/api/players/:id/score", (req, res) => {
    const { amount } = req.body;
    try {
      db.prepare("UPDATE players SET score = score + ? WHERE id = ?").run(amount, req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error adjusting score:", error);
      res.status(500).json({ error: "Failed to adjust score" });
    }
  });

  // Reset game
  app.post("/api/game/reset", (req, res) => {
    try {
      db.prepare("DELETE FROM owned_properties").run();
      db.prepare("UPDATE players SET position = 0, score = 1500, in_jail = 0").run();
      
      const firstPlayer = db.prepare("SELECT id FROM players ORDER BY id ASC LIMIT 1").get() as { id: number } | undefined;
      
      if (firstPlayer) {
        db.prepare("UPDATE game_state SET status = 'playing', current_turn_player_id = ?").run(firstPlayer.id);
      } else {
        db.prepare("UPDATE game_state SET status = 'waiting', current_turn_player_id = NULL").run();
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error resetting game:", error);
      res.status(500).json({ error: "Failed to reset game" });
    }
  });

  // Get all save slots
  app.get("/api/saves", (req, res) => {
    try {
      const saves = db.prepare("SELECT id, name, created_at FROM save_slots ORDER BY created_at DESC").all();
      res.json(saves);
    } catch (error) {
      console.error("Error fetching saves:", error);
      res.status(500).json({ error: "Failed to fetch saves" });
    }
  });

  // Save game to a slot
  app.post("/api/saves", (req, res) => {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Name is required" });
    }
    
    try {
      const players = db.prepare("SELECT * FROM players").all();
      const gameState = db.prepare("SELECT * FROM game_state WHERE id = 1").get();
      const properties = db.prepare("SELECT * FROM owned_properties").all();
      
      const data = JSON.stringify({ players, gameState, properties });
      
      const stmt = db.prepare("INSERT INTO save_slots (name, data) VALUES (?, ?)");
      const info = stmt.run(name, data);
      
      res.status(201).json({ id: info.lastInsertRowid, name });
    } catch (error) {
      console.error("Error saving game:", error);
      res.status(500).json({ error: "Failed to save game" });
    }
  });

  // Load game from a slot
  app.post("/api/saves/:id/load", (req, res) => {
    try {
      const save = db.prepare("SELECT data FROM save_slots WHERE id = ?").get(req.params.id) as { data: string };
      if (!save) {
        return res.status(404).json({ error: "Save not found" });
      }
      
      const { players, gameState, properties } = JSON.parse(save.data);
      
      db.transaction(() => {
        // Clear current state
        db.prepare("DELETE FROM owned_properties").run();
        db.prepare("DELETE FROM players").run();
        
        // Restore players
        const insertPlayer = db.prepare("INSERT INTO players (id, name, score, position, color, avatar, in_jail) VALUES (?, ?, ?, ?, ?, ?, ?)");
        for (const p of players) {
          insertPlayer.run(p.id, p.name, p.score, p.position, p.color, p.avatar, p.in_jail);
        }
        
        // Restore game state
        db.prepare("UPDATE game_state SET status = ?, current_turn_player_id = ? WHERE id = 1").run(gameState.status, gameState.current_turn_player_id);
        
        // Restore properties
        const insertProperty = db.prepare("INSERT INTO owned_properties (space_index, owner_id) VALUES (?, ?)");
        for (const prop of properties) {
          insertProperty.run(prop.space_index, prop.owner_id);
        }
      })();
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error loading game:", error);
      res.status(500).json({ error: "Failed to load game" });
    }
  });

  // Delete a save slot
  app.delete("/api/saves/:id", (req, res) => {
    try {
      db.prepare("DELETE FROM save_slots WHERE id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting save:", error);
      res.status(500).json({ error: "Failed to delete save" });
    }
  });

  // --- Vite Middleware for Development ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);
