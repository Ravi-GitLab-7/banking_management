const User = require('../models/User');
const Transaction = require('../models/Transaction');
const ApiError = require('../utils/ApiError');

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
  const normalizedReceiverEmail = receiverEmail.trim().toLowerCase();
  const sender = await User.findById(userId);
  if (!sender) throw new ApiError(404, 'Sender not found');
  if (sender.email === normalizedReceiverEmail) throw new ApiError(400, 'Cannot transfer to the same account');

  const receiver = await User.findOne({ email: normalizedReceiverEmail });
  if (!receiver) throw new ApiError(404, 'Receiver not found');

  const updatedSender = await User.findOneAndUpdate(
    { _id: userId, balance: { $gte: amount } },
    { $inc: { balance: -amount } },
    { new: true }
  );
  if (!updatedSender) throw new ApiError(400, 'Insufficient balance');

  const updatedReceiver = await User.findOneAndUpdate(
    { _id: receiver._id },
    { $inc: { balance: amount } },
    { new: true }
  );

  if (!updatedReceiver) {
    await User.findByIdAndUpdate(userId, { $inc: { balance: amount } });
    throw new ApiError(500, 'Transfer failed while crediting receiver');
  }

  await Transaction.create({ user: updatedSender._id, type: 'withdraw', amount, balanceAfter: updatedSender.balance });
  await Transaction.create({ user: updatedReceiver._id, type: 'deposit', amount, balanceAfter: updatedReceiver.balance });
  return { balance: updatedSender.balance, receiverEmail: updatedReceiver.email };
}

module.exports = { getAccount, deposit, withdraw, transfer };
