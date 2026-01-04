document.addEventListener('DOMContentLoaded', () => {
    let currentStep = 1;
    let targetRoas = 4;
    let calculatedResults = null;

    // Elements
    const steps = document.querySelectorAll('.step-content');
    const stepIndicators = document.querySelectorAll('.step');
    const stepLines = document.querySelectorAll('.step-line');
    const resultView = document.getElementById('result-view');
    const roasBtns = document.querySelectorAll('.roas-btn');
    
    // Inputs
    const inputHarga = document.getElementById('hargaJual');
    const inputHpp = document.getElementById('hpp');
    const inputAdmin = document.getElementById('adminFee');
    const inputService = document.getElementById('serviceFee');
    const inputCustomRoas = document.getElementById('customRoas');
    const inputWa = document.getElementById('wa-number');

    // Navigation Logic
    const updateUI = () => {
        // Update Step Visibility
        steps.forEach((s, idx) => {
            s.classList.toggle('active', (idx + 1) === currentStep);
        });

        // Update Indicators
        stepIndicators.forEach((ind, idx) => {
            const stepNum = idx + 1;
            ind.classList.remove('active', 'completed');
            if (stepNum === currentStep) ind.classList.add('active');
            if (stepNum < currentStep) ind.classList.add('completed');
        });

        stepLines.forEach((line, idx) => {
            const lineNum = idx + 1;
            line.classList.toggle('completed', lineNum < currentStep);
        });
    };

    document.querySelectorAll('.next-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (validateStep()) {
                currentStep++;
                updateUI();
            }
        });
    });

    document.querySelectorAll('.back-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            currentStep--;
            updateUI();
        });
    });

    // ROAS Selection Logic
    roasBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            roasBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            targetRoas = parseFloat(btn.dataset.val);
            inputCustomRoas.value = ''; // Reset custom if button clicked
        });
    });

    inputCustomRoas.addEventListener('input', (e) => {
        if (e.target.value > 0) {
            roasBtns.forEach(b => b.classList.remove('active'));
            targetRoas = parseFloat(e.target.value);
        }
    });

    // Validation
    const validateStep = () => {
        if (currentStep === 2 && !inputHarga.value) return false;
        if (currentStep === 3 && !inputHpp.value) return false;
        return true;
    };

    // Format IDR Helper
    const formatIDR = (num) => {
        return 'Rp' + Math.floor(num).toLocaleString('id-ID');
    };

    // Main Calculation
    const calculate = () => {
        const harga = parseFloat(inputHarga.value) || 0;
        const hpp = parseFloat(inputHpp.value) || 0;
        const admin = parseFloat(inputAdmin.value) || 0;
        const service = parseFloat(inputService.value) || 0;
        const finalRoas = targetRoas;

        // Formula
        const totalAdminPercent = admin + service;
        const adminAmount = harga * (totalAdminPercent / 100);
        
        // Max Ad Cost based on ROAS target (Revenue / Spend = ROAS) -> Spend = Revenue / ROAS
        const maxAdCost = harga / finalRoas;
        
        // Revenue Estimation (Projected as 1 unit for unit analysis)
        const omzet = harga * finalRoas;
        
        // Net Profit = Revenue - Admin - HPP - Ads
        const netProfit = harga - hpp - adminAmount - maxAdCost;

        // Status
        let status = "RUGI";
        let color = "#e74c3c";
        let emoji = "🔴";

        if (netProfit > (harga * 0.1)) {
            status = "AMAN";
            color = "#2ecc71";
            emoji = "🟢";
        } else if (netProfit > 0) {
            status = "TIPIS";
            color = "#f1c40f";
            emoji = "🟡";
        }

        calculatedResults = {
            harga, hpp, adminAmount, totalAdminPercent, finalRoas,
            maxAdCost, omzet, netProfit, status, color, emoji
        };

        // Render Results
        document.getElementById('res-profit').innerText = formatIDR(netProfit);
        document.getElementById('res-max-ads').innerText = formatIDR(maxAdCost);
        document.getElementById('res-omzet').innerText = formatIDR(omzet);
        
        const badge = document.getElementById('profit-badge');
        badge.innerText = status;
        badge.style.backgroundColor = color;

        // Switch to result view
        document.querySelectorAll('.step-content').forEach(s => s.classList.remove('active'));
        resultView.style.display = 'block';
        window.scrollTo(0,0);
    };

    document.getElementById('calculate-btn').addEventListener('click', calculate);

    // Reset
    document.getElementById('reset-btn').addEventListener('click', () => {
        currentStep = 1;
        resultView.style.display = 'none';
        updateUI();
    });

    // WhatsApp Logic
    document.getElementById('send-wa').addEventListener('click', () => {
        let phone = inputWa.value.replace(/\D/g, '');
        
        if (!phone) {
            alert("Masukkan nomor WhatsApp terlebih dahulu");
            return;
        }

        if (phone.startsWith('08')) {
            phone = '628' + phone.substring(2);
        }

        const res = calculatedResults;
        const message = `📊 *HASIL KALKULATOR ROAS SHOPEE*

Harga Jual : ${formatIDR(res.harga)}
HPP        : ${formatIDR(res.hpp)}
Biaya Admin: ${res.totalAdminPercent}%

Target ROAS: ${res.finalRoas}

💰 *Maks Iklan* : ${formatIDR(res.maxAdCost)}
📈 *Omzet* : ${formatIDR(res.omzet)}
💵 *Profit* : ${formatIDR(res.netProfit)}

Status: ${res.emoji} *${res.status}*

Hitung via:
https://shopeeseller-j84agbe73-yogap198s-projects.vercel.app/

© 2025 by Yoga Pangestu`;

        const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
        window.open(waUrl, '_blank');
    });
});

