const Payment = require("../models/Payment");
const hyp = require("./hyp");

// Returns the customer's money through Hyp when a paid booking is canceled or deleted.
// Mock (pre-Hyp) payments only have their DB status updated.
const refundBookingPayment = async (paymentId) => {
  const payment = await Payment.findById(paymentId);
  if (!payment || payment.status === "refunded") return;
  if (payment.provider === "hyp" && payment.status === "captured" && payment.hypTransId) {
    const reversal = await hyp.reverseTransaction(payment.hypTransId, payment.amount);
    payment.hypRefundId = reversal.refundId || "";
  }
  payment.status = "refunded";
  await payment.save();
};

module.exports = { refundBookingPayment };
