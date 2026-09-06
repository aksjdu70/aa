const mongoose = require('mongoose');

/** A wallet belonging to a site user. Balances are always whole SiteCoins. */
const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    balance: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Balance must be an integer.'
      }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
