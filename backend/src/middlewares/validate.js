const ApiError = require('../utils/ApiError');

function validateRegister(req, _res, next) {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return next(new ApiError(400, 'name, email and password are required'));
  if (String(password).length < 6) return next(new ApiError(400, 'password must be at least 6 characters'));
  return next();
}

function validateLogin(req, _res, next) {
  const { email, password } = req.body;
  if (!email || !password) return next(new ApiError(400, 'email and password are required'));
  return next();
}

function validateAmount(req, _res, next) {
  const amount = Number(req.body.amount);
  if (Number.isNaN(amount) || amount <= 0) return next(new ApiError(400, 'amount must be a number greater than zero'));
  return next();
}

function validateTransfer(req, _res, next) {
  const normalizedReceiverEmail = typeof req.body.receiverEmail === 'string'
    ? req.body.receiverEmail.trim().toLowerCase()
    : '';
  const amount = Number(req.body.amount);
  if (!normalizedReceiverEmail) return next(new ApiError(400, 'receiverEmail is required'));
  req.body.receiverEmail = normalizedReceiverEmail;
  if (Number.isNaN(amount) || amount <= 0) return next(new ApiError(400, 'amount must be a number greater than zero'));
  return next();
}

module.exports = { validateRegister, validateLogin, validateAmount, validateTransfer };
