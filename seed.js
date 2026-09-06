require('dotenv').config();

const crypto = require('crypto');
const mongoose = require('mongoose');
const Token = require('./models/Token');

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sitecoin';

async function seed() {
  await mongoose.connect(mongoUri);

  // 32 random bytes gives a high-entropy token safe to place in an NFC URL.
  const tokenString = crypto.randomBytes(32).toString('base64url');
  await Token.create({ token_string: tokenString });
  console.log(`Write this URL to one NFC tag: http://localhost:${process.env.PORT || 3000}/?token=${tokenString}`);
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error('Unable to seed token:', error);
  await mongoose.disconnect();
  process.exit(1);
});
