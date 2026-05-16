const mqtt = require("mqtt");

const client = mqtt.connect("mqtt://localhost:1883");

client.on("connect", () => {
    console.log("MQTT connecté");
});

client.on("error", (err) => {
    console.log("Erreur MQTT :", err);
});

module.exports = client;