const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");

const router = express.Router();

// GET /api/photo/photosOfUser/:id - Return photos and comments of a user
router.get("/photosOfUser/:id", async (request, response) => {
  const { id } = request.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: "Invalid user id" });
  }

  try {
    const userExists = await User.exists({ _id: id });
    if (!userExists) {
      return response.status(400).json({ message: "User not found" });
    }

    const photos = await Photo.find(
      { user_id: id },
      "_id user_id file_name date_time comments"
    ).lean();

    const result = await Promise.all(
      photos.map(async (photo) => {
        const comments = await Promise.all(
          (photo.comments || []).map(async (c) => {
            const commenter = await User.findById(
              c.user_id,
              "_id first_name last_name"
            ).lean();
            return {
              _id: c._id,
              comment: c.comment,
              date_time: c.date_time,
              user: commenter || null,
            };
          })
        );

        return {
          _id: photo._id,
          user_id: photo.user_id,
          file_name: photo.file_name,
          date_time: photo.date_time,
          comments,
        };
      })
    );

    return response.json(result);
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
});

module.exports = router;
