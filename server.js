const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

// simpan data pembayaran terakhir
let lastPayment = null;




app.get('/', (req, res) => {
res.send(`

<!DOCTYPE html>
<html class="dark" lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;600;800&display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined" rel="stylesheet"/>

<script src="https://cdn.tailwindcss.com"></script>

<style>
body { font-family: 'Plus Jakarta Sans', sans-serif; }

.crystalline-glass {
    background: rgba(40, 48, 45, 0.4);
    backdrop-filter: blur(24px);
}

.emerald-shimmer {
    background: linear-gradient(135deg, #00A381, #E6FFF4, #80D8BD);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
}

.glow {
    animation: glow 0.5s ease;
}

@keyframes glow {
    0% { transform: scale(1); }
    50% { transform: scale(1.1); }
    100% { transform: scale(1); }
}
</style>
</head>

<body class="bg-black text-white min-h-screen flex items-center justify-center">

<div class="text-center">

    <!-- ICON -->
    <div class="mb-6">
        <span class="material-symbols-outlined text-6xl text-green-400">check_circle</span>
    </div>

    <!-- TITLE -->
    <p class="text-xs tracking-widest text-gray-400">QRIS PAYMENT</p>
    <h1 class="text-2xl font-bold mb-6">Payment Successful</h1>

    <!-- CARD -->
    <div id="card" class="crystalline-glass p-10 rounded-3xl border border-gray-700">

        <p class="text-sm text-gray-400 mb-2">Amount Paid</p>

        <div id="amount" class="text-5xl font-bold emerald-shimmer mb-6">
            Rp 0
        </div>

        <p id="order" class="text-xs text-gray-500">
            Menunggu transaksi...
        </p>

    </div>

</div>

<audio id="sound" src="https://www.soundjay.com/buttons/sounds/button-3.mp3"></audio>

<script>
let lastOrder = "";

function formatRupiah(angka){
    return angka.toLocaleString('id-ID');
}

async function loadData(){
    const res = await fetch('/cek');
    const data = await res.json();

    const amountEl = document.getElementById('amount');
    const orderEl = document.getElementById('order');
    const card = document.getElementById('card');
    const sound = document.getElementById('sound');

    if(data && data.amount){

        if(data.order_id !== lastOrder){
            lastOrder = data.order_id;

            amountEl.classList.add("glow");
            setTimeout(()=> amountEl.classList.remove("glow"), 500);

            sound.play();
        }

        amountEl.innerText = "Rp " + formatRupiah(data.amount);
        orderEl.innerText = data.order_id;

    } else {
        amountEl.innerText = "Rp 0";
        orderEl.innerText = "Menunggu transaksi...";
    }
}

setInterval(loadData, 1000);
loadData();
</script>

</body>
</html>

`);
});

// ===== ENDPOINT UNTUK DATA =====
app.get('/cek', (req, res) => {
    res.json(lastPayment);
});

// ===== WEBHOOK MIDTRANS =====
app.post('/webhook', (req, res) => {
    console.log("🔥 WEBHOOK MASUK");
    console.log(req.body);

    if (req.body.transaction_status === "settlement") {
        lastPayment = {
            order_id: req.body.order_id,
            amount: parseInt(req.body.gross_amount)
        };

        console.log("PEMBAYARAN MASUK:", lastPayment);
    }

    res.sendStatus(200);
});

// ===== JALANKAN SERVER =====
app.listen(PORT, () => {
    console.log(`Server jalan di http://localhost:${PORT}`);
});