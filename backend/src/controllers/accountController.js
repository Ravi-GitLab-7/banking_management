const accountService = require('../services/accountService');

async function getAccount(req, res, next) {
  try {
    const result = await accountService.getAccount(req.userId);
    res.status(200).json(result);
  } catch (err) { next(err); }
}

async function deposit(req, res, next) {
  try {
    const result = await accountService.deposit(req.userId, Number(req.body.amount));
    res.status(200).json({ message: 'Deposit successful', ...result });
  } catch (err) { next(err); }
}

async function withdraw(req, res, next) {
  try {
    const result = await accountService.withdraw(req.userId, Number(req.body.amount));
    res.status(200).json({ message: 'Withdrawal successful', ...result });
  } catch (err) { next(err); }
}

async function transfer(req, res, next) {
  try {
    const result = await accountService.transfer(
      req.userId,
      req.body.receiverEmail,
      Number(req.body.amount)
    );
    res.status(200).json({ message: 'Transfer successful', ...result });
  } catch (err) { next(err); }
}

module.exports = { getAccount, deposit, withdraw, transfer };
