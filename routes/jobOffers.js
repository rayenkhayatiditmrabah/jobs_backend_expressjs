const express = require('express');
const router = express.Router();
const JobOffer = require('../models/JobOffer');
const { auth, adminAuth } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// Get all job offers (public)
router.get('/', async (req, res) => {
  try {
    const { category, location, jobType, status } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (location) filter.location = new RegExp(location, 'i');
    if (jobType) filter.jobType = jobType;
    if (status) filter.status = status;
    else filter.status = 'active';

    const jobOffers = await JobOffer.find(filter)
      .populate('postedBy', 'username email')
      .sort({ createdAt: -1 });

    res.json(jobOffers);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single job offer (public)
router.get('/:id', async (req, res) => {
  try {
    const jobOffer = await JobOffer.findById(req.params.id)
      .populate('postedBy', 'username email');

    if (!jobOffer) {
      return res.status(404).json({ message: 'Job offer not found' });
    }

    res.json(jobOffer);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create job offer (authenticated)
router.post('/', auth, [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('company').trim().notEmpty().withMessage('Company is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('requirements').notEmpty().withMessage('Requirements are required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('salary').notEmpty().withMessage('Salary is required'),
  body('jobType').isIn(['full-time', 'part-time', 'contract', 'internship']).withMessage('Invalid job type'),
  body('category').trim().notEmpty().withMessage('Category is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const jobOffer = new JobOffer({
      ...req.body,
      postedBy: req.user.userId
    });

    await jobOffer.save();
    await jobOffer.populate('postedBy', 'username email');

    res.status(201).json(jobOffer);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update job offer (owner or admin)
router.put('/:id', auth, [
  body('title').optional().trim().notEmpty(),
  body('company').optional().trim().notEmpty(),
  body('description').optional().notEmpty(),
  body('requirements').optional().notEmpty(),
  body('location').optional().trim().notEmpty(),
  body('salary').optional().notEmpty(),
  body('jobType').optional().isIn(['full-time', 'part-time', 'contract', 'internship']),
  body('category').optional().trim().notEmpty()
], async (req, res) => {
  try {
    const jobOffer = await JobOffer.findById(req.params.id);

    if (!jobOffer) {
      return res.status(404).json({ message: 'Job offer not found' });
    }

    // Check if user is owner or admin
    if (jobOffer.postedBy.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    Object.assign(jobOffer, req.body);
    await jobOffer.save();
    await jobOffer.populate('postedBy', 'username email');

    res.json(jobOffer);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete job offer (owner or admin)
router.delete('/:id', auth, async (req, res) => {
  try {
    const jobOffer = await JobOffer.findById(req.params.id);

    if (!jobOffer) {
      return res.status(404).json({ message: 'Job offer not found' });
    }

    // Check if user is owner or admin
    if (jobOffer.postedBy.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    await JobOffer.findByIdAndDelete(req.params.id);
    res.json({ message: 'Job offer deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user's job offers (authenticated)
router.get('/user/my-offers', auth, async (req, res) => {
  try {
    const jobOffers = await JobOffer.find({ postedBy: req.user.userId })
      .populate('postedBy', 'username email')
      .sort({ createdAt: -1 });

    res.json(jobOffers);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
