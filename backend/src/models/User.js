// const mongoose = require('mongoose');
// const bcrypt = require('bcryptjs');

// const userSchema = new mongoose.Schema({
//   personalInfo: {
//     name: { type: String, required: true },
//     email: { type: String, required: true, unique: true, lowercase: true },
//     phone: { type: String }
//   },
//   authentication: {
//     password: { type: String },
//     firebaseUid: { type: String }
//   },
//   preferences: {
//     language: { type: String, default: 'en' },
//     notifications: {
//       medicationReminders: { type: Boolean, default: true },
//       interactionAlerts: { type: Boolean, default: true },
//       refillAlerts: { type: Boolean, default: true }
//     }
//   },
//   analytics: {
//     appVersion: { type: String },
//     deviceInfo: { type: String },
//     lastActive: { type: Date }
//   },
//   medications: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Medication' }],
//   emergencyContact: {
//     name: String,
//     phone: String
//   },
//   createdAt: { type: Date, default: Date.now }
// });

// // Hash password before saving
// userSchema.pre('save', async function(next) {
//   if (this.isModified('authentication.password') && this.authentication.password) {
//     this.authentication.password = await bcrypt.hash(this.authentication.password, 10);
//   }
//   next();
// });

// // Compare password method
// userSchema.methods.comparePassword = async function(candidatePassword) {
//   if (!this.authentication.password) return false;
//   return await bcrypt.compare(candidatePassword, this.authentication.password);
// };

// module.exports = mongoose.model('User', userSchema);
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  language: { type: String, default: 'en' },
  medications: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Medication' }],
  createdAt: { type: Date, default: Date.now },
  firebaseUid: { type: String }, // optional if using Firebase

});

// Hash password before saving
userSchema.pre('save', async function() {
    if (this.isModified('password')) {
        this.password = await bcrypt.hash(this.password, 10);
    }
});


// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
