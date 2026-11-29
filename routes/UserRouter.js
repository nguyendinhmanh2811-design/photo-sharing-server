const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");

const router = express.Router();

// GET /api/user/list - Return minimal user list for sidebar
router.get("/list", async (request, response) => {
  try {
    const users = await User.find({}, "_id first_name last_name");
    return response.json(users);
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
});

// GET /api/user/:id - Return detailed info for a user
router.get("/:id", async (request, response) => {
  const { id } = request.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: "Invalid user id" });
  }

  try {
    const user = await User.findById(
      id,
      "_id first_name last_name location description occupation"
    );
    if (!user) {
      return response.status(400).json({ message: "User not found" });
    }
    return response.json(user);
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
});

module.exports = router;
