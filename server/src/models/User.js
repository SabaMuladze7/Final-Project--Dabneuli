import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const SALT_ROUNDS = 12;

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    email: {
      type: String, required: true, unique: true, lowercase: true, trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email'],
    },
    // bcrypt hash; never sent to the client (select: false hides it from queries by default).
    // Length rules for the plain password are checked in validators/auth.js, before hashing.
    password: { type: String, select: false },
    googleId: { type: String, unique: true, sparse: true },
    picture: { type: String, default: '' },
  },
  { timestamps: true },
);

// Hash the password whenever it is set or changed, before saving.
userSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) return;
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
});

userSchema.methods.checkPassword = function (plain) {
  if (!this.password) return Promise.resolve(false); // Google-only account
  return bcrypt.compare(plain, this.password);
};

// What the client may see about a user.
userSchema.methods.toPublic = function () {
  return { id: this._id, name: this.name, email: this.email, picture: this.picture };
};

export const User = mongoose.model('User', userSchema);
