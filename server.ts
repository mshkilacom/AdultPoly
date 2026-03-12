import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import db from "./server/db";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to parse JSON bodies
  app.use(express.json());

  // --- API Routes ---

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
    const { score, position } = req.body;
    try {
      const stmt = db.prepare(`
        UPDATE players 
        SET score = COALESCE(?, score),
            position = COALESCE(?, position)
        WHERE id = ?
      `);
      stmt.run(score, position, req.params.id);
      
      const updatedPlayer = db.prepare("SELECT * FROM players WHERE id = ?").get(req.params.id);
      res.json(updatedPlayer);
    } catch (error) {
      console.error("Error updating player:", error);
      res.status(500).json({ error: "Failed to update player" });
    }
  });

  // Reset game
  app.post("/api/game/reset", (req, res) => {
    try {
      db.prepare("DELETE FROM owned_properties").run();
      db.prepare("DELETE FROM players").run();
      db.prepare("UPDATE game_state SET status = 'waiting', current_turn_player_id = NULL").run();
      res.json({ success: true });
    } catch (error) {
      console.error("Error resetting game:", error);
      res.status(500).json({ error: "Failed to reset game" });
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
