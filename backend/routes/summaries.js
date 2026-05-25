// backend/routes/summaries.js

const router = require('express').Router();
const Summary = require('../models/summary.model');

// Improved Summarizer
const generateSummary = (text) => {
    if (!text || typeof text !== 'string') {
        return {
            summaryText: '',
            bulletPoints: ['Content is too short to summarize.']
        };
    }

    const cleanText = text.replace(/\s+/g, ' ').trim();

    if (cleanText.length < 50) {
        return {
            summaryText: cleanText,
            bulletPoints: ['Content is too short to summarize.']
        };
    }

    const cleanSentence = (sentence) => {
        return sentence
            .replace(/^[-*\d.)\s]+/, '')
            .replace(/^(title|summary|key points?|important points?)\s*:\s*/i, '')
            .replace(/^(however|therefore|overall|in conclusion),?\s+/i, '')
            .trim()
            .replace(/\s+/g, ' ')
            .replace(/^[a-z]/, char => char.toUpperCase());
    };

    const importantWords = [
        'important', 'benefit', 'challenge', 'problem', 'solution', 'result',
        'impact', 'increase', 'reduce', 'improve', 'support', 'help', 'need',
        'must', 'should', 'because', 'therefore', 'main', 'key'
    ];

    const sentences = cleanText
        .split(/(?<=[.!?])\s+/)
        .map(cleanSentence)
        .filter(sentence => sentence.length >= 35 && sentence.length <= 220);

    const seen = new Set();
    const scoredSentences = sentences
        .map((sentence, index) => {
            const lowerSentence = sentence.toLowerCase();
            const keywordScore = importantWords.reduce((score, word) => {
                return lowerSentence.includes(word) ? score + 2 : score;
            }, 0);
            const positionScore = index < 3 ? 3 - index : 0;
            const lengthScore = sentence.length > 70 && sentence.length < 170 ? 2 : 0;

            return {
                sentence,
                index,
                score: keywordScore + positionScore + lengthScore
            };
        })
        .sort((a, b) => b.score - a.score || a.index - b.index);

    const finalPoints = scoredSentences
        .filter(({ sentence }) => {
            const key = sentence.toLowerCase();
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        })
        .slice(0, 6)
        .sort((a, b) => a.index - b.index)
        .map(({ sentence }) => sentence.replace(/[.!?]+$/, ''));

    if (finalPoints.length === 0) {
        finalPoints.push(cleanText.substring(0, 180).trim());
    }

    const summaryText = finalPoints.slice(0, 3).join(' ');

    return { 
        summaryText: summaryText.substring(0, 500),
        bulletPoints: finalPoints 
    };
};

// POST Route
router.route('/add').post(async (req, res) => {
    const { originalText, purpose = 'student' } = req.body;

    if (!originalText) {
        return res.status(400).json({ error: 'originalText is required' });
    }

    try {
        const { summaryText, bulletPoints } = generateSummary(originalText);

        const newSummary = new Summary({
            originalText: originalText.substring(0, 2000), // limit size
            summaryText,
            purpose
        });

        const savedSummary = await newSummary.save();

        res.status(201).json({
            success: true,
            summary: summaryText,
            bulletPoints: bulletPoints,
            savedSummary
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET Route
router.route('/').get(async (req, res) => {
    try {
        const summaries = await Summary.find().sort({ createdAt: -1 });
        res.json(summaries);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
