const express = require("express");

const router = express.Router();

const paymentController = require(
    "../controllers/payment.controller"
);

/*
====================================
CREATE PAYMENT
====================================
*/

router.post(
    "/create-payment",
    paymentController.createPayment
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

router.put(
    "/:id/status",
    paymentController.updateTransactionStatus
);

module.exports = router;