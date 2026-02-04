const express = require('express');
const router = express.Router();
const {
  createPayment,
  getClientPayments,
  getFreelancerPayments,
  releasePayment
} = require('../controllers/paymentController');

router.post('/', createPayment);
router.get('/client/:clientId', getClientPayments);
router.get('/freelancer/:freelancerId', getFreelancerPayments);
router.post('/:paymentId/release', releasePayment);

module.exports = router;
