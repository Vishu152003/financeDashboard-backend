const FinancialRecord = require('../models/FinancialRecord');

const getSummary = async (req, res) => {
  try {
    // Admins see all records globally, analysts only see their own
    const base = {
      isDeleted: false,
      ...(req.user.role === 'analyst' && { createdBy: req.user._id }),
    };

    const [incomeAgg, expenseAgg, categoryAgg, recentRecords] = await Promise.all([
      // Total income
      FinancialRecord.aggregate([
        { $match: { ...base, type: 'income' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      // Total expense
      FinancialRecord.aggregate([
        { $match: { ...base, type: 'expense' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      // Category-wise totals
      FinancialRecord.aggregate([
        { $match: base },
        {
          $group: {
            _id: { type: '$type', category: '$category' },
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { total: -1 } },
      ]),
      // Recent 5 records
      FinancialRecord.find(base)
        .sort({ date: -1 })
        .limit(5)
        .select('amount type category date notes'),
    ]);

    const totalIncome = incomeAgg[0]?.total || 0;
    const totalExpense = expenseAgg[0]?.total || 0;

    res.json({
      // scope tells frontend whether this is global or personal data
      scope: req.user.role === 'analyst' ? 'own' : 'global',
      totalIncome,
      totalExpense,
      netBalance: totalIncome - totalExpense,
      categoryBreakdown: categoryAgg.map((c) => ({
        type: c._id.type,
        category: c._id.category,
        total: c.total,
        count: c.count,
      })),
      recentActivity: recentRecords,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getMonthlyTrends = async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;

    //Sanitize year — reject non-numeric or out-of-range values
    const parsedYear = Number(year);
    if (!Number.isInteger(parsedYear) || parsedYear < 2000 || parsedYear > 2100) {
      return res.status(400).json({ message: 'Invalid year. Must be a number between 2000 and 2100' });
    }

    // analysts only see records they created, admins see everything
    const base = {
      isDeleted: false,
      date: {
        $gte: new Date(`${parsedYear}-01-01`),
        $lte: new Date(`${parsedYear}-12-31`),
      },
      ...(req.user.role === 'analyst' && { createdBy: req.user._id }),
    };

    const trends = await FinancialRecord.aggregate([
      { $match: base },
      {
        $group: {
          _id: { month: { $month: '$date' }, type: '$type' },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.month': 1 } },
    ]);

    // Shape into { month: 1..12, income: X, expense: Y }
    const monthMap = {};
    for (let m = 1; m <= 12; m++) monthMap[m] = { month: m, income: 0, expense: 0 };

    trends.forEach(({ _id, total }) => {
      if (monthMap[_id.month]) monthMap[_id.month][_id.type] = total;
    });

    res.json({
      year: parsedYear,
      scope: req.user.role === 'analyst' ? 'own' : 'global',
      monthly: Object.values(monthMap),
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getSummary, getMonthlyTrends };