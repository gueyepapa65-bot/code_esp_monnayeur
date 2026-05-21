const connectDB = require("./config/db");

require("dotenv").config();

console.log("🚀 server.js exécuté");

const express = require("express");
const cors = require("cors");

const paymentRoutes = require("./routes/payment.routes");

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

/*
====================================
ROUTE PRINCIPALE
====================================
*/

app.get("/", (req, res) => {

    res.send("Backend distributeur automatique OK");

});

/*
====================================
ROUTES PAIEMENT
====================================
*/

app.use("/api/payments", paymentRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log(`Serveur OK sur port ${PORT}`);

});