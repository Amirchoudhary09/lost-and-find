import express from "express";
import { PORT, mongoURL, jwtSecret } from "./config.js";
import mongoose from "mongoose";
import { Item } from "./models/itemmodel.js";
import cors from "cors";
import { createRequire } from "module";
import authRoutes from "./routes/authRoutes.js";
import { protect } from "./middleware/auth.js";

const require = createRequire(import.meta.url); // to require require for multer

const app = express();
app.get("/health", (_req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ ready });
});
app.use(express.json());
app.use(cors());
app.use("/files", express.static("files"));

// Register Authentication Routes
app.use("/auth", authRoutes);

//================================================== multer ==============================================

const multer = require("multer");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./files");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now();
    cb(null, uniqueSuffix + file.originalname);
  },
});

const upload = multer({ storage: storage });

// ============================== get items (with search and filters) =================================

app.get("/item", async (req, res) => {
  try {
    const { search, category, location, itemType } = req.query;
    let query = {};

    if (itemType && itemType !== "all") {
      query.itemType = itemType;
    }
    if (category && category !== "all") {
      query.category = category;
    }
    if (location && location.trim() !== "") {
      query.location = { $regex: location.trim(), $options: "i" };
    }
    if (search && search.trim() !== "") {
      const searchRegex = new RegExp(search.trim(), "i");
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { location: searchRegex },
        { category: searchRegex },
      ];
    }

    // Default sort by newest items
    const items = await Item.find(query).sort({ createdAt: -1 });

    return res.status(200).json({
      count: items.length,
      data: items,
    });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// =============================== post item (protected) ===================================

app.post("/item", protect, upload.single("file"), async (req, res) => {
  try {
    if (
      !req.body.name ||
      !req.body.email ||
      !req.body.phoneno ||
      !req.body.title ||
      !req.body.description ||
      !req.body.itemType ||
      !req.body.category ||
      !req.body.location
    ) {
      return res
        .status(400)
        .send({ message: "Please fill all required fields" });
    }

    const newItem = {
      name: req.body.name,
      email: req.body.email,
      phoneno: req.body.phoneno,
      title: req.body.title,
      description: req.body.description,
      itemType: req.body.itemType,
      category: req.body.category,
      location: req.body.location,
      image: req.file ? req.file.filename : "",
      user: req.user._id, // Associated with authenticated user
    };
    const item = await Item.create(newItem);
    return res.status(200).send(item);
  } catch (error) {
    console.log(error);
    res.status(500).send("error");
  }
});

// =================================- get item by id ==================================

app.get("/item/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const item = await Item.findById(id);
    return res.status(200).json(item);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// =================================== get suggested matches for item ============================

app.get("/item/:id/matches", async (req, res) => {
  try {
    const { id } = req.params;
    const item = await Item.findById(id);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    const targetType = item.itemType === "lost" ? "found" : "lost";

    // 1. Fetch items of the opposite type
    const potentialMatches = await Item.find({
      itemType: targetType,
      _id: { $ne: item._id },
    });

    // 2. Score each potential match based on similarity criteria
    const scoredMatches = potentialMatches.map((candidate) => {
      let score = 0;

      // Condition A: Same Category (High weight)
      if (
        candidate.category &&
        item.category &&
        candidate.category.toLowerCase() === item.category.toLowerCase()
      ) {
        score += 40;
      }

      // Condition B: Same Location (Medium weight)
      if (candidate.location && item.location) {
        const loc1 = candidate.location.toLowerCase().trim();
        const loc2 = item.location.toLowerCase().trim();
        if (loc1 === loc2) {
          score += 30;
        } else if (loc1.includes(loc2) || loc2.includes(loc1)) {
          score += 15;
        }
      }

      // Condition C: Title Keyword Overlap (Medium-High weight)
      if (candidate.title && item.title) {
        const words1 = candidate.title
          .toLowerCase()
          .split(/\s+/)
          .filter((w) => w.length > 2);
        const words2 = item.title
          .toLowerCase()
          .split(/\s+/)
          .filter((w) => w.length > 2);

        let matches = 0;
        words1.forEach((w) => {
          if (words2.includes(w)) matches++;
        });

        if (words1.length > 0 && words2.length > 0) {
          const overlapPercent =
            (matches / Math.max(words1.length, words2.length)) * 100;
          score += overlapPercent * 0.3; // up to 30 points
        }
      }

      // Condition D: Description Keyword Overlap (Low weight)
      if (candidate.description && item.description) {
        const descWords1 = candidate.description
          .toLowerCase()
          .split(/\s+/)
          .filter((w) => w.length > 3);
        const descWords2 = item.description
          .toLowerCase()
          .split(/\s+/)
          .filter((w) => w.length > 3);

        let matches = 0;
        descWords1.forEach((w) => {
          if (descWords2.includes(w)) matches++;
        });

        if (descWords1.length > 0 && descWords2.length > 0) {
          const overlap =
            (matches / Math.max(descWords1.length, descWords2.length)) * 10;
          score += Math.min(overlap, 10); // up to 10 points
        }
      }

      return {
        item: candidate,
        score: Math.round(score),
      };
    });

    // 3. Filter out low scores (e.g. score < 15) and sort by score descending
    const matches = scoredMatches
      .filter((match) => match.score >= 15)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    // Return the bare item objects with score added
    const responseData = matches.map((m) => ({
      ...m.item.toObject(),
      matchScore: m.score,
    }));

    res.status(200).json({ data: responseData });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
});

// =================================== delete item (protected with ownership check) ============================

app.delete("/item/:id", protect, async (req, res) => {
  try {
    const id = req.params.id;
    const item = await Item.findById(id);
    if (!item) {
      return res.status(404).send({ message: "Item not found" });
    }

    // Verify creator ownership (if associated with a user)
    if (item.user && item.user.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .send({ message: "Not authorized to delete this item" });
    }

    await Item.findByIdAndDelete(id);
    return res.status(200).send({ message: "Item deleted successfully" });
  } catch (error) {
    console.log(error.message);
    return res.status(500).send({ message: error.message });
  }
});

if (!mongoURL || !jwtSecret || jwtSecret.length < 32) {
  console.error("Set MONGO_URL and a JWT_SECRET of at least 32 characters.");
  process.exit(1);
}

mongoose
  .connect(mongoURL, { serverSelectionTimeoutMS: 10000 })
  .then(() => {
    app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
  })
  .catch(() => {
    console.error("Could not connect to MongoDB. Check the deployment configuration.");
    process.exit(1);
  });
