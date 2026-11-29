
console.log("✅ reviewRoutes.js loaded");

const express = require("express");
const router = express.Router();

const Review = require("../models/Review");

const upload = require("../middleware/cloudinary");
const authMiddleware = require("../middleware/auth");

/* ===================================
   GET ALL GLOBAL REVIEWS
=================================== */
router.get("/", async (req, res) => {
  try {
    const reviews = await Review.find().sort({
      createdAt: -1,
    });

    res.json(reviews);
  } catch (err) {
    console.error("GET REVIEWS ERROR:", err);

    res.status(500).json({
      message: err.message,
    });
  }
});

/* ===================================
   CREATE GLOBAL REVIEW
=================================== */
router.post(
  "/",
  authMiddleware,
  upload.single("image"),
  async (req, res) => {
    try {
      const {
        customerName,
        rating,
        comment,
        verified,
      } = req.body;

      if (!customerName || !rating || !comment) {
        return res.status(400).json({
          message: "Please provide all required fields",
        });
      }

      const review = new Review({
        customerName,
        rating: Number(rating),
        comment,
        verified: verified === "true",
        image: req.file ? req.file.path : "",
      });

      await review.save();

      res.status(201).json(review);
    } catch (err) {
      console.error("CREATE REVIEW ERROR:", err);

      res.status(500).json({
        message: err.message,
      });
    }
  }
);

/* ===================================
   UPDATE GLOBAL REVIEW
=================================== */
router.put(
  "/:id",
  authMiddleware,
  upload.single("image"),
  async (req, res) => {
    try {
      const review = await Review.findById(req.params.id);

      if (!review) {
        return res.status(404).json({
          message: "Review not found",
        });
      }

      if (req.body.customerName !== undefined) {
        review.customerName = req.body.customerName;
      }

      if (req.body.rating !== undefined) {
        review.rating = Number(req.body.rating);
      }

      if (req.body.comment !== undefined) {
        review.comment = req.body.comment;
      }

      if (req.body.verified !== undefined) {
        review.verified = req.body.verified === "true";
      }

      if (req.file) {
        review.image = req.file.path;
      }

      await review.save();

      res.json(review);
    } catch (err) {
      console.error("UPDATE REVIEW ERROR:", err);

      res.status(500).json({
        message: err.message,
      });
    }
  }
);

/* ===================================
   DELETE GLOBAL REVIEW
=================================== */
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);

    if (!review) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    res.json({
      message: "Review deleted successfully",
    });
  } catch (err) {
    console.error("DELETE REVIEW ERROR:", err);

    res.status(500).json({
      message: err.message,
    });
  }
});

module.exports = router;
