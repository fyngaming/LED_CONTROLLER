// ============================================
// SISTEM KONTROL LAMPU - script.js (3 LAMPU) dengan KONEKSI ESP32
// ============================================

console.log("✅ script.js berhasil dimuat!");

// ⚠️ GANTI DENGAN IP ESP32 ANDA!
const BASE_URL = "http://192.168.100.19";

// Status lampu sinkron dengan ESP32
let lampuStatus = {
    'led-merah': false,
    'led-kuning': false,
    'led-hijau': false
};

// ============================================
// PERBAIKAN UTAMA: MAPPING FILE GAMBAR
// ============================================

// Mapping file gambar untuk setiap lampu
const FILE_GAMBAR = {
    'merah': {
        on: 'assets/led-on.png',      // ⬅️ INI YANG DIPERBAIKI
        off: 'assets/led-off.png'
    },
    'kuning': {
        on: 'assets/led-kuning.png',  // File untuk lampu kuning
        off: 'assets/led-off.png'
    },
    'hijau': {
        on: 'assets/led-hijau.png',   // File untuk lampu hijau
        off: 'assets/led-off.png'
    }
};

// ============================================
// FUNGSI UTAMA: KONTROL LAMPU DENGAN HTTP
// ============================================

async function kontrolLampuESP(warna, aksi) {
    const endpoint = `${BASE_URL}/${warna}`;
    const method = aksi === 'toggle' ? 'POST' : 'GET';
    
    try {
        console.log(`Mengirim ${method} ke: ${endpoint}`);
        
        const response = await fetch(endpoint, {
            method: method,
            mode: 'cors'
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.text();
        console.log(`Response dari ESP32 (${warna}):`, result);
        
        // Update status berdasarkan response
        const statusBaru = result.trim() === 'ON';
        lampuStatus[`led-${warna}`] = statusBaru;
        
        // Update UI
        updateUI(warna, statusBaru);
        
        return statusBaru;
        
    } catch (error) {
        console.error(`Gagal mengontrol lampu ${warna}:`, error);
        alert(`❌ Gagal terhubung ke ESP32!\nPastikan:\n1. IP benar (${BASE_URL})\n2. ESP32 terhubung WiFi\n3. Browser dan ESP32 di jaringan sama`);
        return null;
    }
}

// ============================================
// PERBAIKAN UTAMA: FUNGSI UPDATE UI
// ============================================

function updateUI(warna, status) {
    const tombol = document.getElementById(`led-${warna}`);
    if (!tombol) {
        console.error(`Tombol led-${warna} tidak ditemukan`);
        return;
    }
    
    const parentDiv = tombol.closest('.led');
    if (!parentDiv) {
        console.error(`Container .led untuk ${warna} tidak ditemukan`);
        return;
    }
    
    const imgElement = parentDiv.querySelector('.item-image');
    if (!imgElement) {
        console.error(`Gambar untuk lampu ${warna} tidak ditemukan`);
        return;
    }
    
    console.log(`🎨 Update UI ${warna}: ${status ? 'ON' : 'OFF'}`);
    
    // 1. Update teks tombol
    tombol.textContent = status ? "TURN OFF" : "TURN ON";
    
    // 2. Update warna tombol
    const warnaBackground = status ? getWarnaBackgroundON(warna) : 'linear-gradient(135deg, #579fff 0%, #3d8cff 100%)';
    tombol.style.background = warnaBackground;
    tombol.style.boxShadow = status ? '0px 5px 15px rgba(0, 0, 0, 0.3)' : '0px 3px 6px rgba(87, 159, 255, 0.2)';
    
    // 3. PERBAIKAN UTAMA: Update gambar lampu dengan mapping yang benar
    const fileGambar = FILE_GAMBAR[warna][status ? 'on' : 'off'];
    console.log(`📁 Menggunakan gambar: ${fileGambar}`);
    
    // Coba load gambar dengan error handling
    const imgTest = new Image();
    imgTest.onload = function() {
        // Gambar berhasil dimuat
        imgElement.src = fileGambar;
        console.log(`✅ Gambar ${fileGambar} berhasil dimuat`);
    };
    
    imgTest.onerror = function() {
        // Gambar gagal dimuat, gunakan fallback
        console.error(`❌ Gambar ${fileGambar} tidak ditemukan!`);
        imgElement.src = 'assets/led-off.png';
        
        // Tampilkan alert jika gambar tidak ditemukan
        if (status) {
            alert(`⚠️ File ${fileGambar} tidak ditemukan!\nPastikan file ada di folder assets/`);
        }
    };
    
    // Mulai load gambar
    imgTest.src = fileGambar;
    
    // 4. Update class untuk styling
    if (status) {
        tombol.classList.add('on', `lampu-${warna}`);
        tombol.setAttribute('data-status', 'on');
    } else {
        tombol.classList.remove('on', `lampu-${warna}`);
        tombol.setAttribute('data-status', 'off');
    }
    
    // 5. Tambahkan animasi sederhana
    imgElement.style.opacity = '0.7';
    imgElement.style.transform = 'scale(0.95)';
    imgElement.style.transition = 'all 0.3s ease';
    
    setTimeout(() => {
        imgElement.style.opacity = '1';
        imgElement.style.transform = 'scale(1)';
    }, 300);
}

// Fungsi untuk menentukan warna background
function getWarnaBackgroundON(warna) {
    switch(warna) {
        case 'merah': return 'linear-gradient(135deg, #ff5757 0%, #ff3d3d 100%)';
        case 'kuning': return 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)';
        case 'hijau': return 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)';
        default: return 'linear-gradient(135deg, #579fff 0%, #3d8cff 100%)';
    }
}

// ============================================
// FUNGSI UNTUK MASING-MASING LAMPU
// ============================================

async function setMerahLed() {
    console.log("🟢 Klik tombol lampu MERAH");
    console.log("📁 Akan menggunakan gambar: assets/led-on.png");
    
    const status = await kontrolLampuESP('merah', 'toggle');
    if (status !== null) {
        alert(status ? '✅ Lampu MERAH dinyalakan!' : '⭕ Lampu MERAH dimatikan!');
    }
}

async function setKuningLed() {
    console.log("🟡 Klik tombol lampu KUNING");
    console.log("📁 Akan menggunakan gambar: assets/led-kuning.png");
    
    const status = await kontrolLampuESP('kuning', 'toggle');
    if (status !== null) {
        alert(status ? '✅ Lampu KUNING dinyalakan!' : '⭕ Lampu KUNING dimatikan!');
    }
}

async function setHijauLed() {
    console.log("🟢 Klik tombol lampu HIJAU");
    console.log("📁 Akan menggunakan gambar: assets/led-hijau.png");
    
    const status = await kontrolLampuESP('hijau', 'toggle');
    if (status !== null) {
        alert(status ? '✅ Lampu HIJAU dinyalakan!' : '⭕ Lampu HIJAU dimatikan!');
    }
}

// ============================================
// FUNGSI UNTUK BUTTON CONTROL (SEMUA LAMPU)
// ============================================

async function turnOnAllLights() {
    if (confirm("💡 Nyalakan SEMUA lampu?")) {
        console.log("Menyalakan semua lampu...");
        
        // Kirim request ke semua lampu
        const results = await Promise.all([
            kontrolLampuESP('merah', 'toggle').then(s => s === true),
            kontrolLampuESP('kuning', 'toggle').then(s => s === true),
            kontrolLampuESP('hijau', 'toggle').then(s => s === true)
        ]);
        
        // Cek jika semua berhasil dinyalakan
        const semuaNyala = results.every(r => r === true);
        if (semuaNyala) {
            alert("✨ SEMUA LAMPU TELAH DINYALAKAN!");
        }
    }
}

async function resetAllLights() {
    if (confirm("⚠️ Matikan SEMUA lampu?")) {
        console.log("Mematikan semua lampu...");
        
        // Matikan lampu yang sedang menyala
        const promises = [];
        
        if (lampuStatus['led-merah']) {
            promises.push(kontrolLampuESP('merah', 'toggle'));
        }
        if (lampuStatus['led-kuning']) {
            promises.push(kontrolLampuESP('kuning', 'toggle'));
        }
        if (lampuStatus['led-hijau']) {
            promises.push(kontrolLampuESP('hijau', 'toggle'));
        }
        
        if (promises.length > 0) {
            await Promise.all(promises);
        }
        
        alert("♻️ SEMUA LAMPU TELAH DIMATIKAN!");
    }
}

// ============================================
// FUNGSI BANTUAN
// ============================================

// Ambil status awal dari ESP32 saat halaman dimuat
async function muatStatusAwal() {
    console.log("Mengambil status awal dari ESP32...");
    
    try {
        const [statusMerah, statusKuning, statusHijau] = await Promise.all([
            fetch(`${BASE_URL}/merah`).then(r => r.text()),
            fetch(`${BASE_URL}/kuning`).then(r => r.text()),
            fetch(`${BASE_URL}/hijau`).then(r => r.text())
        ]);
        
        lampuStatus['led-merah'] = statusMerah.trim() === 'ON';
        lampuStatus['led-kuning'] = statusKuning.trim() === 'ON';
        lampuStatus['led-hijau'] = statusHijau.trim() === 'ON';
        
        console.log("📊 Status awal dari ESP32:");
        console.log(`  • Merah: ${lampuStatus['led-merah'] ? 'ON' : 'OFF'}`);
        console.log(`  • Kuning: ${lampuStatus['led-kuning'] ? 'ON' : 'OFF'}`);
        console.log(`  • Hijau: ${lampuStatus['led-hijau'] ? 'ON' : 'OFF'}`);
        
        // Update UI berdasarkan status
        updateUI('merah', lampuStatus['led-merah']);
        updateUI('kuning', lampuStatus['led-kuning']);
        updateUI('hijau', lampuStatus['led-hijau']);
        
    } catch (error) {
        console.error("Gagal mengambil status awal:", error);
        alert("⚠️ Tidak bisa mengambil status lampu dari ESP32.\nPastikan koneksi dan IP benar.");
    }
}

// ============================================
// INISIALISASI
// ============================================

document.addEventListener('DOMContentLoaded', async function() {
    console.log("📄 Halaman siap, menghubungkan ke ESP32...");
    console.log("🌐 Target ESP32: " + BASE_URL);
    console.log("📁 Mapping gambar yang digunakan:");
    console.log("   • Merah ON:  " + FILE_GAMBAR.merah.on);
    console.log("   • Merah OFF: " + FILE_GAMBAR.merah.off);
    console.log("   • Kuning ON: " + FILE_GAMBAR.kuning.on);
    console.log("   • Hijau ON:  " + FILE_GAMBAR.hijau.on);
    console.log("============================================");
    
    // Cek halaman LED
    const path = window.location.pathname;
    if (path.includes('led')) {
        console.log("✅ Halaman LED terdeteksi");
    }
    
    // Muat status awal dari ESP32
    await muatStatusAwal();
    
    // Tambah button control
    tambahControlButtons();
});

// Fungsi untuk menambahkan container button control
function tambahControlButtons() {
    if (document.querySelector('.control-buttons')) return;
    
    const ledsSection = document.querySelector('.leds');
    if (!ledsSection) return;
    
    const controlContainer = document.createElement('div');
    controlContainer.className = 'control-buttons';
    
    const turnOnAllBtn = document.createElement('button');
    turnOnAllBtn.id = 'turn-on-all-btn';
    turnOnAllBtn.className = 'control-btn turn-on-all';
    turnOnAllBtn.innerHTML = '<i class="fas fa-lightbulb"></i> TURN ON ALL';
    turnOnAllBtn.onclick = turnOnAllLights;
    
    const resetAllBtn = document.createElement('button');
    resetAllBtn.id = 'reset-all-btn';
    resetAllBtn.className = 'control-btn reset-all';
    resetAllBtn.innerHTML = '<i class="fas fa-redo"></i> RESET ALL';
    resetAllBtn.onclick = resetAllLights;
    
    controlContainer.appendChild(turnOnAllBtn);
    controlContainer.appendChild(resetAllBtn);
    
    ledsSection.parentNode.insertBefore(controlContainer, ledsSection.nextSibling);
    console.log("✅ Control buttons ditambahkan");
}

// ============================================
// EKSPOR FUNGSI KE WINDOW OBJECT
// ============================================

window.setMerahLed = setMerahLed;
window.setKuningLed = setKuningLed;
window.setHijauLed = setHijauLed;
window.turnOnAllLights = turnOnAllLights;
window.resetAllLights = resetAllLights;

console.log("🚀 Sistem kontrol lampu ESP32 siap!");
console.log("👉 Klik tombol 'LED MERAH' untuk test!");