import express from "express";
import mongoose from "mongoose";
import Ride from "../models/ride.js";
import User from "../models/user.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authenticateToken, async (req, res) => {
  const { pickup, dropoff, pickupCoords, dropoffCoords, time, additionalStops } = req.body ?? {};
  if (typeof pickup !== "string" || !pickup.trim() || typeof dropoff !== "string" || !dropoff.trim()) {
    return res.status(400).json({ error: "Pickup and drop-off are required" });
  }

  const customerId = req.user?.id;
  if (!mongoose.isObjectIdOrHexString(customerId)) {
    return res.status(403).json({ error: "Customer account required" });
  }

  try {
    if (!await User.exists({ _id: customerId, role: "customer" })) {
      return res.status(403).json({ error: "Customer account required" });
    }

    const ride = await Ride.create({
      pickup: pickup.trim(),
      dropoff: dropoff.trim(),
      pickupCoords,
      dropoffCoords,
      time,
      additionalStops,
      customerId,
    });
    return res.status(201).json(ride);
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ error: "Invalid ride request" });
    }
    return res.status(500).json({ error: "Failed to create ride" });
  }
});

export default router;
