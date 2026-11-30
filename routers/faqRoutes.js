
const express = require("express");
const router = express.Router();

const Faq = require("../models/Faq");
const authMiddleware = require("../middleware/auth");

/* ===================================
   GET ALL GLOBAL FAQs
   GET /api/faqs
=================================== */
router.get("/", async (req, res) => {
  try {
    const faqs = await Faq.find().sort({ createdAt: -1 });

    res.status(200).json(faqs);
  } catch (err) {
    console.error("Get FAQs error:", err);

    res.status(500).json({
      message: err.message,
    });
  }
});

/* ===================================
   ADD GLOBAL FAQs
   POST /api/faqs
=================================== */
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { faqs } = req.body;

    if (!Array.isArray(faqs) || faqs.length === 0) {
      return res.status(400).json({
        message: "At least one question and answer is required.",
      });
    }

    if (faqs.length > 10) {
      return res.status(400).json({
        message: "Maximum 10 FAQs are allowed.",
      });
    }

    const cleanedFaqs = faqs
      .map((faq) => ({
        question: faq.question?.trim(),
        answer: faq.answer?.trim(),
        active: faq.active !== false,
      }))
      .filter((faq) => faq.question && faq.answer);

    if (cleanedFaqs.length === 0) {
      return res.status(400).json({
        message: "Question and answer are required.",
      });
    }

    // Only one global FAQ document
    const existingFaq = await Faq.findOne();

    if (existingFaq) {
      return res.status(400).json({
        message: "Global FAQs already exist. Please edit them.",
      });
    }

    const faq = await Faq.create({
      faqs: cleanedFaqs,
    });

    res.status(201).json(faq);
  } catch (err) {
    console.error("Add FAQ error:", err);

    res.status(500).json({
      message: err.message,
    });
  }
});

/* ===================================
   UPDATE GLOBAL FAQs
   PUT /api/faqs/:id
=================================== */
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { faqs } = req.body;

    if (!Array.isArray(faqs) || faqs.length === 0) {
      return res.status(400).json({
        message: "At least one question and answer is required.",
      });
    }

    if (faqs.length > 10) {
      return res.status(400).json({
        message: "Maximum 10 FAQs are allowed.",
      });
    }

    const cleanedFaqs = faqs
      .map((faq) => ({
        question: faq.question?.trim(),
        answer: faq.answer?.trim(),
        active: faq.active !== false,
      }))
      .filter((faq) => faq.question && faq.answer);

    if (cleanedFaqs.length === 0) {
      return res.status(400).json({
        message: "Question and answer are required.",
      });
    }

    const faq = await Faq.findByIdAndUpdate(
      req.params.id,
      {
        faqs: cleanedFaqs,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!faq) {
      return res.status(404).json({
        message: "FAQ not found.",
      });
    }

    res.status(200).json(faq);
  } catch (err) {
    console.error("Update FAQ error:", err);

    res.status(500).json({
      message: err.message,
    });
  }
});

/* ===================================
   DELETE GLOBAL FAQs
   DELETE /api/faqs/:id
=================================== */
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const faq = await Faq.findByIdAndDelete(req.params.id);

    if (!faq) {
      return res.status(404).json({
        message: "FAQ not found.",
      });
    }

    res.status(200).json({
      message: "Global FAQs deleted successfully.",
    });
  } catch (err) {
    console.error("Delete FAQ error:", err);

    res.status(500).json({
      message: err.message,
    });
  }
});

module.exports = router;
