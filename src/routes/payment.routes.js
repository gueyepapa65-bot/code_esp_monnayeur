const express = require("express");

const router = express.Router();

const paymentController = require(
    "../controllers/payment.controller"
);

/*
====================================
CREATE PAYMENT (WAVE CHECKOUT)
====================================
*/

router.post(
    "/create-payment",
    paymentController.createPayment
);

/*
====================================
CHECK PAYMENT STATUS
====================================
*/

router.get(
    "/status/:checkoutId",
    paymentController.checkPaymentStatus
);

/*
====================================
GET ALL TRANSACTIONS
====================================
*/

router.get(
    "/",
    paymentController.getTransactions
);

/*
====================================
GET TRANSACTION BY ID
====================================
*/

router.get(
    "/:id",
    paymentController.getTransactionById
);

/*
====================================
UPDATE TRANSACTION STATUS
====================================
*/

router.put(
    "/:id/status",
    paymentController.updateTransactionStatus
);

/*
====================================
REFUND PAYMENT
====================================
*/

router.post(
    "/:transactionId/refund",
    paymentController.refundPayment
);

module.exports = router;