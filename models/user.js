const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, enum: ['employee', 'manager'], default: 'employee' },
  leaveBalance: { type: Number, default: 20 } // 20 days per year
});

module.exports = mongoose.model('User', UserSchema);