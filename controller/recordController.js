const { validationResult } = require('express-validator');
const FinancialRecord = require('../models/FinancialRecord');

// GET /records — viewer, analyst, admin
const getRecords = async (req, res) => {
  try {
    const { type, category, startDate, endDate, amount, page = 1, limit = 20 } = req.query;
    const filter = { isDeleted: false };

    if (type) filter.type = type;
    if (category) filter.category = new RegExp(category, 'i');
    if (amount) filter.amount = Number(amount);

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [records, total] = await Promise.all([
      FinancialRecord.find(filter)
        .sort({ date: -1 })
        .skip(skip)
        .limit(Number(limit))
        .populate('createdBy', 'name email'),
      FinancialRecord.countDocuments(filter),
    ]);

    res.json({ total, page: Number(page), limit: Number(limit), records });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /records — admin only
const createRecord = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(422).json({ errors: errors.array() });

  try {
    const record = await FinancialRecord.create({
      ...req.body,
      createdBy: req.user._id,
    });
    res.status(201).json(record);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PATCH /records/:id — admin only
const updateRecord = async (req, res) => {
  try {
    const record = await FinancialRecord.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      req.body,
      { new: true, runValidators: true }
    );
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// DELETE /records/:id — soft delete, admin only
const deleteRecord = async (req, res) => {
  try {
    const record = await FinancialRecord.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { isDeleted: true },
      { new: true }
    );
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json({ message: 'Record deleted', id: record._id });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getRecords, createRecord, updateRecord, deleteRecord };