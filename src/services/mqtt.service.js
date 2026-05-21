const mqtt = require("mqtt");

/*
====================================
HIVEMQ CLOUD CONFIG
====================================
*/

const host =
"c2cf477c4f264d6e853e9714f26c050c.s1.eu.hivemq.cloud";

const options = {
    port: 8883,
    protocol: "mqtts",

    username: process.env.MQTT_USERNAME,
    password: process.env.MQTT_PASSWORD,

    reconnectPeriod: 5000,
    keepalive: 60,
    clean: true
};

/*
====================================
CONNEXION MQTT
====================================
*/

const client = mqtt.connect(
    `mqtts://${host}`,
    options
);

client.on("connect", () => {
    console.log("🚀 MQTT HiveMQ connecté avec succès !");
});

client.on("error", (err) => {
    console.log("❌ MQTT erreur :", err.message);
});

/*
====================================
ENVOI MESSAGE MQTT
====================================
*/

exports.sendCommandToMachine = (data) => {

    const message = JSON.stringify(data);

    client.publish(
        "distributeur/commande",
        message
    );

    console.log("📤 Commande envoyée :", message);
};