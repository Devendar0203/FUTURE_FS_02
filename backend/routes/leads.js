const express = require('express');
const router = express.Router();
const { body, param, query, validationResult } = require('express-validator');
const { protect } = require('../middleware/auth');
const Lead = require('../models/Lead');
const Note = require('../models/Note');

// Apply auth middleware to ALL lead routes
router.use(protect);

// ─── Helper: validation error handler ─────────────────────────────────────────
const handleValidation = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: errors.array()[0].msg });
    return true;
  }
  return false;
};

// ─── GET /api/leads ────────────────────────────────────────────────────────────
// Supports: ?search=<text>&status=<New|Contacted|Converted>&page=1&limit=20
router.get('/', async (req, res) => {
  try {
    const { search, status, page = 1, limit = 50 } = req.query;
    const filter = {};

    if (status && ['New', 'Contacted', 'Converted'].includes(status)) {
      filter.status = status;
    }

    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { phone: searchRegex },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [leads, total] = await Promise.all([
      Lead.find(filter)
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Lead.countDocuments(filter),
    ]);

    res.json({
      leads,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (err) {
    console.error('Get leads error:', err);
    res.status(500).json({ message: 'Failed to fetch leads' });
  }
});

// ─── GET /api/leads/stats ─────────────────────────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const currentYear = new Date().getFullYear();
    const prevYear = currentYear - 1;

    const [statusCounts, monthlyData, sourceData] = await Promise.all([
      Lead.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Lead.aggregate([
        { $match: { created_at: { $gte: new Date(`${prevYear}-01-01`) } } },
        {
          $group: {
            _id: { year: { $year: '$created_at' }, month: { $month: '$created_at' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Lead.aggregate([
        { $group: { _id: '$source', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    const stats = { New: 0, Contacted: 0, Converted: 0 };
    statusCounts.forEach(({ _id, count }) => {
      if (_id in stats) stats[_id] = count;
    });

    const total = stats.New + stats.Contacted + stats.Converted;
    const conversionRate = total > 0 ? ((stats.Converted / total) * 100).toFixed(1) : '0.0';

    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const currMap = {}, prevMap = {};
    monthlyData.forEach(({ _id, count }) => {
      if (_id.year === currentYear) currMap[_id.month] = count;
      if (_id.year === prevYear)    prevMap[_id.month] = count;
    });

    // Build 12-month combined array
    const monthly = months.map((label, i) => {
      const m = i + 1;
      return { month: label, currentYear: currMap[m] || 0, previousYear: prevMap[m] || 0 };
    });

    // Linear regression trend for current year
    const vals = monthly.map(d => d.currentYear);
    const n = vals.length;
    const xMean = (n - 1) / 2;
    const yMean = vals.reduce((a, b) => a + b, 0) / n;
    let num = 0, den = 0;
    vals.forEach((y, x) => { num += (x - xMean) * (y - yMean); den += (x - xMean) ** 2; });
    const slope = den !== 0 ? num / den : 0;
    const intercept = yMean - slope * xMean;
    const monthlyWithTrend = monthly.map((d, i) => ({
      ...d,
      trend: Math.max(0, parseFloat((slope * i + intercept).toFixed(2))),
    }));

    // YoY growth rate
    const currTotal = Object.values(currMap).reduce((a, b) => a + b, 0);
    const prevTotal = Object.values(prevMap).reduce((a, b) => a + b, 0);
    const growthRate = prevTotal > 0
      ? (((currTotal - prevTotal) / prevTotal) * 100).toFixed(1)
      : null;

    res.json({
      total, ...stats, conversionRate,
      monthly: monthlyWithTrend,
      currentYear, prevYear, growthRate,
      sources: sourceData.map(s => ({ source: s._id || 'Other', count: s.count })),
    });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ message: 'Failed to fetch stats' });
  }
});

// ─── GET /api/leads/:id ────────────────────────────────────────────────────────
router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid lead ID')],
  async (req, res) => {
    if (handleValidation(req, res)) return;
    try {
      const lead = await Lead.findById(req.params.id);
      if (!lead) return res.status(404).json({ message: 'Lead not found' });
      res.json({ lead });
    } catch (err) {
      console.error('Get lead error:', err);
      res.status(500).json({ message: 'Failed to fetch lead' });
    }
  }
);

// ─── POST /api/leads ───────────────────────────────────────────────────────────
router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required')
      .isLength({ min: 2, max: 150 }).withMessage('Name must be 2–150 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('phone').optional({ checkFalsy: true })
      .matches(/^[+\d\s\-().]{7,20}$/).withMessage('Invalid phone number'),
    body('source').optional()
      .isIn(['Website', 'Referral', 'Social Media', 'Email Campaign', 'Cold Call', 'Event', 'Other'])
      .withMessage('Invalid source'),
    body('message').optional().isLength({ max: 2000 }).withMessage('Message too long'),
    body('status').optional()
      .isIn(['New', 'Contacted', 'Converted']).withMessage('Invalid status'),
  ],
  async (req, res) => {
    if (handleValidation(req, res)) return;
    try {
      const lead = await Lead.create(req.body);
      res.status(201).json({ lead });
    } catch (err) {
      console.error('Create lead error:', err);
      if (err.name === 'ValidationError') {
        return res.status(400).json({ message: Object.values(err.errors)[0].message });
      }
      res.status(500).json({ message: 'Failed to create lead' });
    }
  }
);

// ─── PUT /api/leads/:id/status ────────────────────────────────────────────────
router.put(
  '/:id/status',
  [
    param('id').isMongoId().withMessage('Invalid lead ID'),
    body('status')
      .isIn(['New', 'Contacted', 'Converted'])
      .withMessage('Status must be New, Contacted, or Converted'),
  ],
  async (req, res) => {
    if (handleValidation(req, res)) return;
    try {
      const lead = await Lead.findByIdAndUpdate(
        req.params.id,
        { status: req.body.status },
        { new: true, runValidators: true }
      );
      if (!lead) return res.status(404).json({ message: 'Lead not found' });
      res.json({ lead });
    } catch (err) {
      console.error('Update status error:', err);
      res.status(500).json({ message: 'Failed to update status' });
    }
  }
);

// ─── DELETE /api/leads/:id ────────────────────────────────────────────────────
router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid lead ID')],
  async (req, res) => {
    if (handleValidation(req, res)) return;
    try {
      const lead = await Lead.findByIdAndDelete(req.params.id);
      if (!lead) return res.status(404).json({ message: 'Lead not found' });

      // Also delete associated notes
      await Note.deleteMany({ lead_id: req.params.id });

      res.json({ message: 'Lead and associated notes deleted successfully' });
    } catch (err) {
      console.error('Delete lead error:', err);
      res.status(500).json({ message: 'Failed to delete lead' });
    }
  }
);

// ─── POST /api/leads/:id/notes ────────────────────────────────────────────────
router.post(
  '/:id/notes',
  [
    param('id').isMongoId().withMessage('Invalid lead ID'),
    body('content').trim().notEmpty().withMessage('Note content is required')
      .isLength({ max: 5000 }).withMessage('Note cannot exceed 5000 characters'),
  ],
  async (req, res) => {
    if (handleValidation(req, res)) return;
    try {
      const lead = await Lead.findById(req.params.id);
      if (!lead) return res.status(404).json({ message: 'Lead not found' });

      const note = await Note.create({
        lead_id: req.params.id,
        content: req.body.content,
      });
      res.status(201).json({ note });
    } catch (err) {
      console.error('Create note error:', err);
      res.status(500).json({ message: 'Failed to create note' });
    }
  }
);

// ─── GET /api/leads/:id/notes ─────────────────────────────────────────────────
router.get(
  '/:id/notes',
  [param('id').isMongoId().withMessage('Invalid lead ID')],
  async (req, res) => {
    if (handleValidation(req, res)) return;
    try {
      const notes = await Note.find({ lead_id: req.params.id })
        .sort({ created_at: -1 });
      res.json({ notes });
    } catch (err) {
      console.error('Get notes error:', err);
      res.status(500).json({ message: 'Failed to fetch notes' });
    }
  }
);

module.exports = router;
