/*
====================================
WAVE API CONFIGURATION
====================================
*/

require("dotenv").config();

module.exports = {
    // Wave API Key (obtenir depuis Wave Business Portal)
    apiKey: process.env.WAVE_API_KEY || "",

    // Wave Signing Secret (optionnel, pour request signing)
    signingSecret: process.env.WAVE_SIGNING_SECRET || "",

    // Base URL Wave
    baseUrl: "https://api.wave.com",

    // Endpoints
    endpoints: {
        checkout: "/v1/checkout/sessions",
        checkoutById: "/v1/checkout/sessions/:id",
        refund: "/v1/checkout/sessions/:id/refund",
        expire: "/v1/checkout/sessions/:id/expire"
    },

    // Validation
    validation: {
        minAmount: 100,
        maxAmount: 10000000,
        currency: "XOF"
    },

    // Configuration par défaut pour les sessions
    sessionDefaults: {
        expirationMinutes: 30,
        currency: "XOF"
    }
};

