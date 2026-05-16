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
        default: "pending"
    },

    reference: {
        type: String,
        default: () => Date.now().toString()
    }

}, {
    timestamps: true
});

module.exports = mongoose.model(
    "Transaction",
    transactionSchema
);