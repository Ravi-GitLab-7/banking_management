const express = require('express');
const accountController = require('../controllers/accountController');
const authMiddleware = require('../middlewares/authMiddleware');
const { validateAmount, validateTransfer } = require('../middlewares/validate');

const router = express.Router();
router.use(authMiddleware);
router.get('/me', accountController.getAccount);
router.post('/deposit', validateAmount, accountController.deposit);
router.post('/withdraw', validateAmount, accountController.withdraw);
router.post('/transfer', validateTransfer, accountController.transfer);

module.exports = router;
