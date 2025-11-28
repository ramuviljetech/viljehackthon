const express = require('express');
const router = express.Router();
const familyAgent = require('../agents/FamilyAgent');

// Get clarifying questions for family setup
router.post('/family/clarifying-questions', async (req, res) => {
  try {
    const { familyData } = req.body;
    const questions = await familyAgent.askClarifyingQuestions(familyData);
    res.json({ questions });
  } catch (error) {
    console.error('Error generating questions:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

