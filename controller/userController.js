const User = require('../models/user');

// GET /users — admin only
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-__v');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PATCH /users/:id/role — admin only
const updateUserRole = async (req, res) => {
  const { role } = req.body;
  const allowed = ['viewer', 'analyst', 'admin'];

  if (!allowed.includes(role))
    return res.status(400).json({ message: 'Invalid role' });

  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-__v');

    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PATCH /users/:id/status — admin only
const toggleUserStatus = async (req, res) => {
  try {
    // Prevent admin from deactivating their own account
    if (req.user._id.toString() === req.params.id) {
  return res.status(400).json({ 
    message: "You cannot deactivate your own account" 
  });
  }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.isActive = !user.isActive;
    await user.save();
    res.json({ id: user._id, isActive: user.isActive });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getAllUsers, updateUserRole, toggleUserStatus };