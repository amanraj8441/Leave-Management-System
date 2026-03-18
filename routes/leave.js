const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Leave = require('../models/Leave');
const User = require('../models/User');

// Middleware for authentication
function auth(req, res, next) {
  const token = req.headers.authorization;
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// Submit leave request
router.post('/request', auth, async (req, res) => {
  const { type, startDate, endDate, reason } = req.body;
  const leave = new Leave({ user: req.user.id, type, startDate, endDate, reason });
  await leave.save();
  res.json({ message: 'Leave request submitted' });
});

// View own leave history
router.get('/my-leaves', auth, async (req, res) => {
  const leaves = await Leave.find({ user: req.user.id });
  res.json(leaves);
});

// Manager: view all pending requests
router.get('/pending', auth, async (req, res) => {
  if (req.user.role !== 'manager') return res.status(403).json({ error: 'Access denied' });
  const leaves = await Leave.find({ status: 'Pending' }).populate('user', 'name email');
  res.json(leaves);
});

// Manager: approve/reject
router.post('/update/:id', auth, async (req, res) => {
  if (req.user.role !== 'manager') return res.status(403).json({ error: 'Access denied' });
  const { status, comment } = req.body;
  const leave = await Leave.findById(req.params.id).populate('user');
  leave.status = status;
  leave.managerComment = comment;
  await leave.save();

  // Update leave balance if approved
  if (status === 'Approved') {
    const user = await User.findById(leave.user._id);
    user.leaveBalance -= 1;
    await user.save();
  }

  res.json({ message: 'Leave updated' });
});

module.exports = router;