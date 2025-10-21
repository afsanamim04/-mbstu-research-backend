const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  name:      { type: String, default: "" },        // << required বাদ, default ফাঁকা
  dob:       { type: String, default: "" },
  gender:    { type: String, default: "" },
  bio:       { type: String, default: "" },
  email:     { type: String, required: true, unique: true },
  password:  { type: String, required: true },
  isVerified: { type: Boolean, default: false },

  profilePic: { type: String, default: "" },
  coverPhoto: { type: String, default: "" }
});
module.exports = mongoose.model('User', userSchema);
