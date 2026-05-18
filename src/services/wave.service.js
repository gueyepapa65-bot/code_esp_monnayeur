const axios = require("axios");
const crypto = require("crypto");

/*
====================================
WAVE CHECKOUT API SERVICE
====================================
*/

// Configuration
const WAVE_BASE_URL = "https://api.wave.com";
const WAVE_API_KEY = process.env.WAVE_API_KEY;
const WAVE_SIGNING_SECRET = process.env.WAVE_SIGNING_SECRET;

// Instance Axios pour Wave API
const waveClient = axios.create({
    baseURL: WAVE_BASE_URL,
    timeout: 10000,
    headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${WAVE_API_KEY}`
    }
});

/*
====================================
SIGNATURE POUR REQUEST SIGNING
====================================
*/

const generateSignature = (body) => {
    const timestamp = Math.floor(Date.now() / 1000);
    const payload = `${timestamp}${body}`;

    const signature = crypto
        .createHmac("sha256", WAVE_SIGNING_SECRET)
        .update(payload)
        .digest("hex");

    return {
        timestamp,
        signature,
        header: `t=${timestamp},v1=${signature}`
    };
};

/*
====================================
CRÉER UNE SESSION CHECKOUT
====================================
*/

exports.createCheckoutSession = async (montant, numero, successUrl, errorUrl, clientReference) => {
    try {
        console.log("📱 Création session Wave Checkout...");

        // Convertir le montant en string (Wave API requirements)
        const montantStr = montant.toString();

        const body = JSON.stringify({
            amount: montantStr,
            currency: "XOF",
            error_url: errorUrl,
            success_url: successUrl,
            client_reference: clientReference,
            restrict_payer_mobile: numero
        });

        // Générer la signature si le signing secret est configuré
        const signatureData = WAVE_SIGNING_SECRET ? generateSignature(body) : null;

        const config = {
            method: "POST",
            url: `${WAVE_BASE_URL}/v1/checkout/sessions`,
            data: body,
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${WAVE_API_KEY}`
            }
        };

        // Ajouter le header de signature si disponible
        if (signatureData) {
            config.headers["Wave-Signature"] = signatureData.header;
        }

        const response = await axios(config);

        return {
            success: true,
            checkoutId: response.data.id,
            waveTransactionId: response.data.transaction_id,
            paymentUrl: response.data.wave_launch_url,
            checkoutStatus: response.data.checkout_status,
            paymentStatus: response.data.payment_status,
            data: response.data
        };

    } catch (error) {
        console.error("❌ Erreur création session Wave:", error.response?.data || error.message);

        return {
            success: false,
            error: error.response?.data?.error || error.message,
            errorCode: error.response?.data?.error?.code,
            errorMessage: error.response?.data?.error?.message
        };
    }
};

/*
====================================
RÉCUPÉRER LE STATUT D'UNE SESSION
====================================
*/

exports.getCheckoutSession = async (checkoutId) => {
    try {
        console.log(`📊 Récupération session Wave: ${checkoutId}`);

        const config = {
            method: "GET",
            url: `${WAVE_BASE_URL}/v1/checkout/sessions/${checkoutId}`,
            headers: {
                "Authorization": `Bearer ${WAVE_API_KEY}`
            }
        };

        // Pour GET sans body, signature = juste le timestamp
        if (WAVE_SIGNING_SECRET) {
            const timestamp = Math.floor(Date.now() / 1000);
            const signature = crypto
                .createHmac("sha256", WAVE_SIGNING_SECRET)
                .update(timestamp.toString())
                .digest("hex");

            config.headers["Wave-Signature"] = `t=${timestamp},v1=${signature}`;
        }

        const response = await axios(config);

        return {
            success: true,
            checkoutStatus: response.data.checkout_status,
            paymentStatus: response.data.payment_status,
            amount: response.data.amount,
            currency: response.data.currency,
            waveTransactionId: response.data.transaction_id,
            lastPaymentError: response.data.last_payment_error,
            data: response.data
        };

    } catch (error) {
        console.error("❌ Erreur récupération session Wave:", error.response?.data || error.message);

        return {
            success: false,
            error: error.response?.data?.error || error.message
        };
    }
};

/*
====================================
RÉCUPÉRER PAR TRANSACTION ID
====================================
*/

exports.getCheckoutByTransactionId = async (transactionId) => {
    try {
        console.log(`🔍 Recherche session Wave par transaction: ${transactionId}`);

        const config = {
            method: "GET",
            url: `${WAVE_BASE_URL}/v1/checkout/sessions`,
            headers: {
                "Authorization": `Bearer ${WAVE_API_KEY}`
            },
            params: {
                transaction_id: transactionId
            }
        };

        const response = await axios(config);

        return {
            success: true,
            data: response.data
        };

    } catch (error) {
        console.error("❌ Erreur recherche transaction:", error.response?.data || error.message);

        return {
            success: false,
            error: error.response?.data?.error || error.message
        };
    }
};

/*
====================================
REFUND (REMBOURSEMENT)
====================================
*/

exports.refundCheckout = async (checkoutId) => {
    try {
        console.log(`💰 Remboursement session Wave: ${checkoutId}`);

        const config = {
            method: "POST",
            url: `${WAVE_BASE_URL}/v1/checkout/sessions/${checkoutId}/refund`,
            headers: {
                "Authorization": `Bearer ${WAVE_API_KEY}`
            }
        };

        // Génération signature pour POST sans body
        if (WAVE_SIGNING_SECRET) {
            const timestamp = Math.floor(Date.now() / 1000);
            const signature = crypto
                .createHmac("sha256", WAVE_SIGNING_SECRET)
                .update(timestamp.toString())
                .digest("hex");

            config.headers["Wave-Signature"] = `t=${timestamp},v1=${signature}`;
        }

        const response = await axios(config);

        return {
            success: true,
            message: "Remboursement effectué"
        };

    } catch (error) {
        console.error("❌ Erreur remboursement:", error.response?.data || error.message);

        return {
            success: false,
            error: error.response?.data?.error || error.message,
            errorCode: error.response?.status
        };
    }
};

/*
====================================
API WAVE INITIALE (MOCK)
====================================
*/

exports.initPayment = async (montant, numero) => {
    
    console.log("Service paiement appelé");

    // 🔴 Simulation API externe (Wave / Orange Money)
    // Plus tard ici tu mettras une vraie API

    return {
        status: "pending",
        montant,
        numero,
        provider: "mock-wave",
        transactionId: "TX-" + Date.now()
    };
};