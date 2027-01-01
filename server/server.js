require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
// CORS configuration
const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://zingy-sunburst-12059f.netlify.app",
    "https://ext.krushilwebservices.in"
];

app.use(cors({
    origin: allowedOrigins
}));
app.use(express.json());
const Transaction = require("./models/Transaction");
const auth = require("./middleware/auth");
app.use("/api/auth", require("./routes/auth"));

app.get("/api/transactions", auth, async (req, res) => {
    try {
        const items = await Transaction.find({ user: req.user }).sort({ date: -1 });
        res.json(items);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post("/api/transactions", auth, async (req, res) => {
    try {
        const item = await Transaction.create({ ...req.body, user: req.user });
        res.status(201).json(item);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

app.put("/api/transactions/:id", auth, async (req, res) => {
    try {
        const { user, ...data } = req.body;
        const item = await Transaction.findOneAndUpdate(
            { _id: req.params.id, user: req.user },
            data,
            { new: true, runValidators: true }
        );
        if (!item) return res.status(404).json({ message: "Not found" });
        res.json(item);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

app.delete("/api/transactions/:id", auth, async (req, res) => {
    try {
        const item = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.user });
        if (!item) return res.status(404).json({ message: "Not found" });
        res.json({ message: "Deleted" });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

app.get("/", (req, res) => res.send("API is running"));

const PORT = process.env.PORT || 5000;

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected");
        app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch((err) => console.error("Connection failed:", err.message));