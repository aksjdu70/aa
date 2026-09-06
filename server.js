require('dotenv').config();

const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const User = require('./models/User');
const Token = require('./models/Token');

const app = express();
const port = Number(process.env.PORT || 3000);
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sitecoin';
const mockUsername = process.env.MOCK_USERNAME || 'nfc-demo-user';
const reward = 10;

app.use(express.static(path.join(__dirname, 'public')));

/**
 * Claims an NFC token for the demo account.
 *
 * `findOneAndUpdate` includes `is_used: false` in its query. MongoDB performs
 * that conditional update atomically, so concurrent requests can only make one
 * request change a particular token from unused to used.
 */
app.get('/api/claim', async (req, res) => {
  const tokenString = typeof req.query.token === 'string' ? req.query.token.trim() : '';

  if (!tokenString) {
    return res.status(400).json({ success: false, message: 'A claim token is required.' });
  }

  try {
    // In production, obtain this user from an authenticated session/JWT instead.
    const user = await User.findOneAndUpdate(
      { username: mockUsername },
      { $setOnInsert: { username: mockUsername, balance: 0 } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    // This is the anti-replay gate: a used or nonexistent token cannot match.
    const claimedToken = await Token.findOneAndUpdate(
      { token_string: tokenString, is_used: false },
      { $set: { is_used: true } },
      { new: true }
    );

    if (!claimedToken) {
      return res.status(409).json({
        success: false,
        message: 'This token is invalid or has already been claimed.'
      });
    }

    const creditedUser = await User.findByIdAndUpdate(
      user._id,
      { $inc: { balance: reward } },
      { new: true }
    );

    return res.json({
      success: true,
      earned: reward,
      balance: creditedUser.balance
    });
  } catch (error) {
    console.error('Claim failed:', error);
    return res.status(500).json({ success: false, message: 'Unable to process the claim.' });
  }
});

async function start() {
  await mongoose.connect(mongoUri);
  app.listen(port, () => console.log(`SiteCoin server listening on http://localhost:${port}`));
}

start().catch((error) => {
  console.error('Unable to connect to MongoDB:', error);
  process.exit(1);
});
