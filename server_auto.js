const express = require('express');
const app = express();
const PORT = 3000;

let lastPayment = null;

// parse JSON
app.use(express.json());

// /cek → ESP panggil
app.get('/cek', (req, res) => {
    if (lastPayment) {
        res.json(lastPayment);
    } else {
        res.json({ "order_id": "", "amount": 0 });
    }
});

// /clear → setelah ESP menerima pembayaran
app.get('/clear', (req, res) => {
    lastPayment = null;
    res.send("Cleared");
});

// Simulasi pembayaran otomatis setiap 10 detik
setInterval(() => {
    const randomNominal = Math.floor(Math.random() * 50000) + 10000; // Rp 10.000 - 60.000
    const orderId = "SIMUL" + Date.now();
    lastPayment = { order_id: orderId, amount: randomNominal };
    console.log(`Simulasi Payment: ${orderId} - Rp ${randomNominal}`);
}, 100000);

app.listen(PORT, () => {
    console.log(`Server otomatis running on http://192.168.1.3:${PORT}`);
});