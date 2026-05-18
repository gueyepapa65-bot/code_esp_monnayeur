const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({

    montant: {
        type: Number,
        required: true
    },

    numero: {
        type: String,
        required: true
    },

    status: {
        type: String,
        enum: ["PENDING", "SENT", "COMPLETED", "FAILED", "REFUNDED"],
        default: "PENDING"
    },

    reference: {
        type: String,
        default: () => Date.now().toString()
    },

    /* ====================================
       WAVE INTEGRATION
       ==================================== */

    provider: {
        type: String,
        enum: ["WAVE", "MOMO", "PAYDUNYA", "CINETPAY"],
        default: "WAVE"
    },

    checkoutId: {
        type: String,
        sparse: true
    },

    waveTransactionId: {
        type: String,
        sparse: true
    },

    paymentStatus: {
        type: String,
        enum: ["processing", "cancelled", "succeeded"],
        default: "processing"
    },

    waveErrorCode: {
        type: String,
        sparse: true
    },

    waveErrorMessage: {
        type: String,
        sparse: true
    },

    clientReference: {
        type: String,
        unique: true,
        sparse: true
    },

    successUrl: String,
    errorUrl: String

}, {
    timestamps: true
});

module.exports = mongoose.model(
    "Transaction",
    transactionSchema
);