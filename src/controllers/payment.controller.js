const mqttService = require("../services/mqtt.service");

const Transaction = require(
    "../models/transaction.model"
);


exports.createPayment = async (req, res) => {
    try {

        const { montant, numero } = req.body;

        // 1. VALIDATION
        if (!montant || montant <= 0) {
            return res.status(400).json({
                success: false,
                message: "Montant invalide"
            });
        }

        if (!numero) {
            return res.status(400).json({
                success: false,
                message: "Numéro requis"
            });
        }

        // 2. CREATION TRANSACTION
        const transaction = await Transaction.create({
            montant,
            numero,
            status: "PENDING"
        });

        // 3. ENVOI MQTT (machine ESP32)
        try {
            await mqttService.sendCommandToMachine({
                action: "DISPENSE",
                transactionId: transaction._id,
                montant,
                numero
            });

            transaction.status = "SENT";
            await transaction.save();

        } catch (mqttError) {

            transaction.status = "FAILED";
            await transaction.save();

            return res.status(500).json({
                success: false,
                message: "Erreur envoi machine MQTT"
            });
        }

        // 4. REPONSE API
        res.json({
            success: true,
            message: "Paiement envoyé à la machine",
            transaction
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Erreur serveur"
        });
    }
};

exports.getTransactions = async (req, res) => {

    try {

        const transactions =
        await Transaction.find()
        .sort({ createdAt: -1 });

        res.json({

            success: true,
            count: transactions.length,
            transactions

        });

    } catch (error) {

        console.log(error);

        res.status(500).json({

            success: false,
            message: "Erreur serveur"

        });
    }
};

exports.getTransactionById = async (req, res) => {

    try {

        const transaction =
        await Transaction.findById(
            req.params.id
        );

        /*
        ============================
        TRANSACTION INTROUVABLE
        ============================
        */

        if (!transaction) {

            return res.status(404).json({

                success: false,
                message: "Transaction introuvable"

            });
        }

        /*
        ============================
        REPONSE API
        ============================
        */

        res.json({

            success: true,
            transaction

        });

    } catch (error) {

        console.log(error);

        res.status(500).json({

            success: false,
            message: "Erreur serveur"

        });
    }
};

exports.updateTransactionStatus = async (req, res) => {

    try {

        const { status } = req.body;

        const transaction =
        await Transaction.findByIdAndUpdate(

            req.params.id,

            {
                status
            },

            {
                new: true
            }

        );

        /*
        ============================
        TRANSACTION INTROUVABLE
        ============================
        */

        if (!transaction) {

            return res.status(404).json({

                success: false,
                message: "Transaction introuvable"

            });
        }

        /*
        ============================
        REPONSE API
        ============================
        */

        res.json({

            success: true,
            message: "Status mis à jour",
            transaction

        });

    } catch (error) {

        console.log(error);

        res.status(500).json({

            success: false,
            message: "Erreur serveur"

        });
    }
};