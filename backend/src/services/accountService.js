const User = require('../models/User');
const Transaction = require('../models/Transaction');
const ApiError = require('../utils/ApiError');
const mongoose = require('mongoose');

async function getAccount(userId) {
  const user = await User.findById(userId).select('-password');
  if (!user) throw new ApiError(404, 'User not found');

  const transactions = await Transaction.find({ user: userId }).sort({ createdAt: -1 }).limit(20);
  return { user, transactions };
}

async function deposit(userId, amount) {
  if (amount <= 0) throw new ApiError(400, 'Amount must be greater than zero');
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found');

  user.balance += amount;
  await user.save();
  await Transaction.create({ user: user._id, type: 'deposit', amount, balanceAfter: user.balance });
  return { balance: user.balance };
}

async function withdraw(userId, amount) {
  if (amount <= 0) throw new ApiError(400, 'Amount must be greater than zero');
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.balance < amount) throw new ApiError(400, 'Insufficient balance');

  user.balance -= amount;
  await user.save();
  await Transaction.create({ user: user._id, type: 'withdraw', amount, balanceAfter: user.balance });
  return { balance: user.balance };
}

async function transfer(userId, receiverEmail, amount) {
  if (!receiverEmail) throw new ApiError(400, 'receiverEmail is required');
  if (amount <= 0) throw new ApiError(400, 'Amount must be greater than zero');

  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    const sender = await User.findById(userId).session(session);
    if (!sender) throw new ApiError(404, 'Sender not found');
    if (sender.email === receiverEmail.toLowerCase()) throw new ApiError(400, 'Cannot transfer to the same account');

    const receiver = await User.findOne({ email: receiverEmail.toLowerCase() }).session(session);
    if (!receiver) throw new ApiError(404, 'Receiver not found');
    if (sender.balance < amount) throw new ApiError(400, 'Insufficient balance');

    sender.balance -= amount;
    receiver.balance += amount;
    await sender.save({ session });
    await receiver.save({ session });

    await Transaction.create(
      [
        { user: sender._id, type: 'withdraw', amount, balanceAfter: sender.balance },
        { user: receiver._id, type: 'deposit', amount, balanceAfter: receiver.balance }
      ],
      { session }
    );

    await session.commitTransaction();
    return { balance: sender.balance, receiverEmail: receiver.email };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}

module.exports = { getAccount, deposit, withdraw, transfer };
