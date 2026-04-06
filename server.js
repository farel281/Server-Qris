// server.js
const express = require('express');
const cors = require('cors');
const midtransClient = require('midtrans-client');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// ===== MIDTRANS CONFIG =====
const coreApi = new midtransClient.CoreApi({
    isProduction: false, // ganti true jika production
    serverKey: process.env.MIDTRANS_SERVER_KEY,
    clientKey: process.env.MIDTRANS_CLIENT_KEY
});

// simpan data pembayaran terakhir
let lastPayment = null;

// ===== UI HTML =====
app.get('/', (req, res) => {
    res.send(`
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>QRIS GEN Z</title>
<style>
body {
    margin: 0;
    font-family: 'Poppins', sans-serif;
    background: radial-gradient(circle at top, #1e1b4b, #020617);
    color: white;
    text-align: center;
}
.card {
    margin-top: 80px;
    display: inline-block;
    padding: 40px;
    border-radius: 25px;
    backdrop-filter: blur(20px);
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1);
    box-shadow: 0 0 40px rgba(139,92,246,0.3);
}
.amount {
    font-size: 65px;
    margin: 20px 0;
    background: linear-gradient(90deg, #a78bfa, #c084fc);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    transition: 0.3s;
}
.status {
    margin-top: 10px;
    font-size: 16px;
    color: #22d3ee;
}
</style>
</head>
<body>

<div class="card">
    <h2>QRIS PAYMENT</h2>
    <div id="amount">Rp 0</div>
    <div id="order">Menunggu transaksi...</div>
    <div id="status">Standby</div>
</div>

<script>
let lastOrder = "";

async function loadData(){
    const res = await fetch('/cek');
    const data = await res.json();

    const amountEl = document.getElementById('amount');
    const orderEl = document.getElementById('order');
    const statusEl = document.getElementById('status');

    if(data && data.amount){
        if(data.order_id !== lastOrder){
            lastOrder = data.order_id;
        }

        amountEl.innerText = "Rp " + data.amount.toLocaleString();
        orderEl.innerText = data.order_id;
        statusEl.innerText = "Pembayaran Berhasil ✨";

        // kembali ke standby 15 detik
        setTimeout(() => {
            amountEl.innerText = "Rp 0";
            orderEl.innerText = "Menunggu transaksi...";
            statusEl.innerText = "Standby";
        }, 15000);
    }
}

setInterval(loadData, 1000);
loadData();
</script>

</body>
</html>
    `);
});

// ===== Endpoint cek data =====
app.get('/cek', (req, res) => {
    res.json(lastPayment);
});

// ===== Webhook Midtrans =====
app.post('/webhook', (req, res) => {
    console.log("🔥 WEBHOOK MASUK", req.body);

    if(req.body.transaction_status === "settlement"){
        lastPayment = {
            order_id: req.body.order_id,
            amount: parseInt(req.body.gross_amount)
        };
        console.log("PEMBAYARAN MASUK:", lastPayment);
    }

    res.sendStatus(200);
});

// ===== Jalankan server =====
app.listen(PORT, () => {
    console.log(`Server jalan di port ${PORT}`);
});
