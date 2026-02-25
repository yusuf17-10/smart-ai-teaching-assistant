const History = require('../models/History');

exports.getHistory = async (req, res) => {
  try {
    const items = await History.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      history: items,
    });
  } catch (error) {
    console.error('History fetch error:', error.message);
    res.status(500).json({ message: 'Failed to fetch history' });
  }
};
