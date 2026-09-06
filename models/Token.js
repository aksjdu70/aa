const mongoose = require('mongoose');

/** A single-use, pre-provisioned value encoded in an NFC tag URL. */
const tokenSchema = new mongoose.Schema(
  {
    token_string: { type: String, required: true, unique: true, index: true },
    is_used: { type: Boolean, required: true, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Token', tokenSchema);
