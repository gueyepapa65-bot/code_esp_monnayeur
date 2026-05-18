const mqttService = require("../services/mqtt.service");
const waveService = require("../services/wave.service");

const Transaction = require(
    "../models/transaction.model"
);

/*
====================================
CRÉER UN PAIEMENT WAVE
====================================
*/

exports.createPayment = async (req, res) => {
    try {

        const { montant, numero, successUrl, errorUrl } = req.body;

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

        if (!successUrl || !errorUrl) {
            return res.status(400).json({
                success: false,
                message: "URLs de redirection requises"
            });
        }

        // 2. CRÉATION TRANSACTION EN BASE
        const clientReference = `TX-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        const transaction = await Transaction.create({
            montant,
            numero,
            status: "PENDING",
            provider: "WAVE",
            clientReference,
            successUrl,
            errorUrl,
            paymentStatus: "processing"
        });

        // 3. CRÉATION SESSION WAVE CHECKOUT
        const waveResponse = await waveService.createCheckoutSession(
            montant,
            numero,
            successUrl,
            errorUrl,
            clientReference
        );

        if (!waveResponse.success) {
            transaction.status = "FAILED";
            transaction.waveErrorCode = waveResponse.errorCode;
            transaction.waveErrorMessage = waveResponse.errorMessage;
            await transaction.save();

            return res.status(400).json({
                success: false,
                message: "Erreur création session Wave",
                error: waveResponse.errorMessage
            });
        }

        // 4. MISE À JOUR TRANSACTION AVEC DONNÉES WAVE
        transaction.checkoutId = waveResponse.checkoutId;
        transaction.waveTransactionId = waveResponse.waveTransactionId;
        transaction.status = "SENT";
        await transaction.save();

        // 5. ENVOI MQTT (machine ESP32) - optionnel
        try {
            await mqttService.sendCommandToMachine({
                action: "DISPENSE",
                transactionId: transaction._id,
                montant,
                numero,
                waveCheckoutId: waveResponse.checkoutId
            });
        } catch (mqttError) {
            console.warn("⚠️ Erreur MQTT (non-bloquant):", mqttError.message);
        }

        // 6. REPONSE API
        res.json({
            success: true,
            message: "Session Wave créée",
            transaction: {
                _id: transaction._id,
                montant: transaction.montant,
                numero: transaction.numero,
                clientReference: transaction.clientReference,
                checkoutId: transaction.checkoutId,
                waveTransactionId: transaction.waveTransactionId,
                paymentUrl: waveResponse.paymentUrl
            }
        });

    } catch (error) {
        console.log("❌ Erreur createPayment:", error);
        res.status(500).json({
            success: false,
            message: "Erreur serveur"
        });
    }
};

/*
====================================
VÉRIFIER LE STATUT WAVE
====================================
*/

exports.checkPaymentStatus = async (req, res) => {
    try {

        const { checkoutId } = req.params;

        if (!checkoutId) {
            return res.status(400).json({
                success: false,
                message: "checkoutId requis"
            });
        }

        // Récupérer la transaction
        const transaction = await Transaction.findOne({ checkoutId });

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction introuvable"
            });
        }

        // Vérifier le statut auprès de Wave
        const waveStatus = await waveService.getCheckoutSession(checkoutId);

        if (!waveStatus.success) {
            return res.status(400).json({
                success: false,
                message: "Erreur récupération statut Wave"
            });
        }

        // Mettre à jour la transaction
        transaction.paymentStatus = waveStatus.paymentStatus;
        transaction.checkoutStatus = waveStatus.checkoutStatus;

        if (waveStatus.lastPaymentError) {
            transaction.waveErrorCode = waveStatus.lastPaymentError.code;
            transaction.waveErrorMessage = waveStatus.lastPaymentError.message;
        }

        // Déterminer le statut global
        if (waveStatus.paymentStatus === "succeeded") {
            transaction.status = "COMPLETED";
        } else if (waveStatus.paymentStatus === "cancelled") {
            transaction.status = "FAILED";
        }

        await transaction.save();

        res.json({
            success: true,
            transaction,
            waveData: waveStatus.data
        });

    } catch (error) {
        console.log("❌ Erreur checkPaymentStatus:", error);
        res.status(500).json({
            success: false,
            message: "Erreur serveur"
        });
    }
};

/*
====================================
OBTENIR TOUTES LES TRANSACTIONS
====================================
*/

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

/*
====================================
OBTENIR TRANSACTION PAR ID
====================================
*/

exports.getTransactionById = async (req, res) => {

    try {

        const transaction =
        await Transaction.findById(
            req.params.id
        );

        if (!transaction) {

            return res.status(404).json({

                success: false,
                message: "Transaction introuvable"

            });
        }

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

/*
====================================
METTRE À JOUR LE STATUT
====================================
*/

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

        if (!transaction) {

            return res.status(404).json({

                success: false,
                message: "Transaction introuvable"

            });
        }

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

/*
====================================
REMBOURSEMENT WAVE
====================================
*/

exports.refundPayment = async (req, res) => {
    try {

        const { transactionId } = req.params;

        // Récupérer la transaction
        const transaction = await Transaction.findById(transactionId);

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction introuvable"
            });
        }

        if (!transaction.checkoutId) {
            return res.status(400).json({
                success: false,
                message: "Pas de checkout Wave pour cette transaction"
            });
        }

        // Effectuer le remboursement Wave
        const refundResult = await waveService.refundCheckout(transaction.checkoutId);

        if (!refundResult.success) {
            return res.status(400).json({
                success: false,
                message: "Erreur remboursement Wave",
                error: refundResult.error
            });
        }

        // Mettre à jour la transaction
        transaction.status = "REFUNDED";
        transaction.paymentStatus = "cancelled";
        await transaction.save();

        res.json({
            success: true,
            message: "Remboursement effectué",
            transaction
        });

    } catch (error) {
        console.log("❌ Erreur refundPayment:", error);
        res.status(500).json({
            success: false,
            message: "Erreur serveur"

        });
    }
};