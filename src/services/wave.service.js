const axios = require("axios");

/*
====================================
SERVICE PAIEMENT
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