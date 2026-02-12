const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const User = require("./models/user");
const bcrypt = require("bcryptjs");
const adminRoutes = require("./routes/adminRoutes");

// Load environment variables
dotenv.config();

// Initialize Express
const app = express();

// -------------------
// Middleware
// -------------------
app.use(cors());
app.use(express.json());

// Admin routes
app.use("/api/admin", adminRoutes);

// Connect to MongoDB
connectDB()
  .then(async () => {
    console.log("MongoDB connected");

    // Create default admin if not exists
    const adminEmail = "admin@carrental.com";
    const adminExists = await User.findOne({ email: adminEmail });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash("Admin@123", 10);
      await new User({
        name: "Super Admin",
        email: adminEmail,
        number: "09123456789",
        password: hashedPassword,
        role: "admin",
      }).save();
      console.log("Admin created: admin@carrental.com / Admin@123");
    }
  })
  .catch(console.error);

// -------------------
// Routes
// -------------------
app.use("/api/auth", require("./routes/auth"));
app.use("/api/cars", require("./routes/cars"));
app.use("/api/bookings", require("./routes/bookings"));
app.use("/api/users", require("./routes/users"));

// Test route
app.get("/", (req, res) => res.send("Car Rental API running"));

// -------------------
// Error handler
// -------------------
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Server error", error: err.message });
});

// -------------------
// Start server
// -------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));