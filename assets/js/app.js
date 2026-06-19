
// ============================================================
//  DATA
// ============================================================
let monitoringData = [];
let headerData = [];

// ============================================================
//  STATE
// ============================================================
async function loadJsonData() {

    console.log("LOAD JSON DIPANGGIL");

    const awal =
        document.getElementById('tanggalAwal').value;

    const akhir =
        document.getElementById('tanggalAkhir').value;

    console.log(awal, akhir);


    const monitoringResponse =
        await fetch(
            `api/get_task.php?awal=${awal}&akhir=${akhir}`
        );

    monitoringData =
        await monitoringResponse.json();

    console.log(monitoringData);

    const configResponse =
        await fetch('data/config.json');

    headerData =
        await configResponse.json();

    console.log(headerData);

}
let filterText = '';

// ============================================================
//  DOM REFS
// ============================================================
const monitoringBody = document.getElementById('monitoringBody');
const headerTableBody = document.getElementById('headerTableBody');
const searchInput = document.getElementById('searchInput');
const refreshBtn = document.getElementById('refreshBtn');
const currentDateEl = document.getElementById('currentDate');
const lastUpdateEl = document.getElementById('lastUpdate');
const rowCountEl = document.getElementById('rowCount');
const toastEl = document.getElementById('toast');
const toastMsg = document.getElementById('toastMessage');

const tabs = document.querySelectorAll('.nav-tab');
const panels = {
    monitoring: document.getElementById('panel-monitoring'),
    api: document.getElementById('panel-api')
};

// ============================================================
//  HELPERS
// ============================================================
function formatDate() {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
}

function nowString() {
    const d = new Date();
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function showToast(msg, icon = 'fa-check-circle') {
    toastMsg.textContent = msg;
    toastEl.querySelector('i').className = `fas ${icon}`;
    toastEl.classList.add('show');
    clearTimeout(toastEl._hideTimer);
    toastEl._hideTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
}

// ============================================================
//  SELISIH WAKTU
// ============================================================
function selisihLebihDari1Jam(task3, task4) {

    if (
        !task3 || !task4 ||
        task3 === '---' ||
        task4 === '---'
    ){
        return false;
    }

    const t3 = new Date(`2000-01-01 ${task3}`);
    const t4 = new Date(`2000-01-01 ${task4}`);

    const selisihMenit =
        (t4 - t3) / 1000 / 60;

    return selisihMenit > 60;
}

// ============================================================
//  JAM
// ============================================================

function isiJamOtomatis(){

    const taskid =
        document.getElementById('taskIdSelect').value;

    let waktu = '';

    if(taskid == '3'){

        waktu = selectedData.jamReg;

    }else if(taskid == '4'){

        waktu = selectedData.jamSoapie;

    }else if(taskid == '5'){

        waktu = selectedData.task5;

    }else if(taskid == '6'){

        waktu = selectedData.task6;

    }else if(taskid == '7'){

        waktu = selectedData.task7;

    }

    if(!waktu || waktu === '---'){
        return;
    }

    const pecah = waktu.split(':');

    document.getElementById('jam').value =
        pecah[0];

    document.getElementById('menit').value =
        pecah[1];

    document.getElementById('detik').value =
        pecah[2];
}

// ============================================================
//  RENDER MONITORING TABLE
// ============================================================
function renderMonitoring() {
    const q = filterText.trim().toLowerCase();
    const filtered = monitoringData.filter(row =>
        row.noRawat.toLowerCase().includes(q)
    );

    if (filtered.length === 0) {
        monitoringBody.innerHTML = `
            <tr class="empty-row">
                <td colspan="12">
                    <i class="fas fa-inbox" style="margin-right:8px; opacity:0.5;"></i>
                    Tidak ada data ditemukan
                </td>
            </tr>
        `;
        rowCountEl.textContent = '0';
        return;
    }

    let html = '';
    filtered.forEach((row, idx) => {

    // STATUS
    
        let status = '';

        const t3 = row.task3 !== '---';
        const t4 = row.task4 !== '---';
        const t5 = row.task5 !== '---';
        const t6 = row.task6 !== '---';
        const t7 = row.task7 !== '---';

        if(t3 && t4 && t5 && t6 && t7){

            status = '🟢 Lengkap';

        }
        if(t3 && t4 && t5){

            status = '🟢 Selesai';

        }else if(t3 && t4 && !t5 && !t6 && !t7){

            status = '🔵 Dilayani';

        }else if(t3 && !t4 && !t5 && !t6 && !t7){

            status = '🟡 Belum';

        }else if(!t3 && !t4 && !t5 && !t6 && !t7){

            status = '⚫ Kosong';

        }else if(row.isBatal){

            status = '⚫ Batal MJKN';

        }else{

            status = '🔴 Anomali';

        }

        const taskValues = [
            row.task3,
            row.task4,
            row.task5,
            row.task6,
            row.task7
        ];

        html += `<tr>`;
        html += `<td><strong style="color:#1e4a2b;">${row.nobooking || row.noRawat}</strong></td>`;
        
        // POLI
        html += `
        <td>
            ${row.poli || '-'}
        </td>
        `;

        // DOKTER
        html += `
        <td>
            ${row.dokter || '-'}
        </td>
        `;

        // REG
        html += `
        <td>
            <span class="simrs-time">
                ${row.jamReg || '-'}
            </span>
        </td>
        `;

        html += `
        <td>
            <span class="simrs-time">
                ${row.jamSoapie || '-'}
            </span>
        </td>
        `;

        const merahTask4 =
        selisihLebihDari1Jam(
            row.task3,
            row.task4
        );


        taskValues.forEach((val, index) => {
            if (val === '---' || val === '-' || val === '') {
                html += `<td><span class="task-time">-</span></td>`;
            } else {
                if(index === 1 && merahTask4){

                    html += `
                        <td>
                            <span class="task-time task-danger">
                                ${val}
                            </span>
                        </td>
                    `;

                }else{

                    html += `
                        <td>
                            <span class="task-time">
                                ${val}
                            </span>
                        </td>
                    `;
                }
            }
        });
        
        //STATUS
        html += ` 
        <td>
            <span class="status-badge">
                ${status}
            </span>
        </td>
        `;

        // AKSI kolom — tombol Kirim
        html += `
            <td style="text-align:center;">
                <div class="aksi-wrap">
                    <button class="btn-kirim" 
                        data-index="${idx}" 
                        data-rawat="${row.noRawat}"
                        data-booking="${row.nobooking}">
                        <i class="fas fa-paper-plane"></i> Kirim
                    </button>
                </div>
            </td>
        `;
        html += `</tr>`;
    });

    monitoringBody.innerHTML = html;
    rowCountEl.textContent = filtered.length;

    // event listener untuk tombol Kirim
    document.querySelectorAll('.btn-kirim').forEach(btn => {
        btn.addEventListener('click', function() {

            window.selectedData =
                monitoringData[this.dataset.index];

            document.getElementById('modalPush').style.display = 'flex';

            document.getElementById('modalNoRawat').textContent =
                this.dataset.rawat;

            document.getElementById('modalNoBooking').textContent =
                this.dataset.booking || this.dataset.rawat;
            
            document
            .getElementById('btnSendAntrol')
            .disabled = true;

            document
            .getElementById('payloadJson')
            .value = '';

            document
            .getElementById('responseArea')
            .value = '';

            document.getElementById('jam').value = '';
            document.getElementById('menit').value = '';
            document.getElementById('detik').value = '';

            document.getElementById('payloadJson').value = '';
            document.getElementById('responseArea').value = '';

            document.getElementById('btnSendAntrol').disabled = true;
            

        });
    });
}

// event tombol kirim ditutup
document.getElementById('btnCloseModal')
.addEventListener('click', function(){

    document.getElementById('modalPush')
        .style.display = 'none';

});


//event generate json
document
.getElementById('btnGenerate')
.addEventListener('click', function(){

    const taskid =
        document.getElementById('taskIdSelect').value;

    const jam =
        document.getElementById('jam').value;

    const menit =
        document.getElementById('menit').value;

    const detik =
        document.getElementById('detik').value;

    const waktu =
        jam + ':' +
        menit + ':' +
        detik;

    const kodebooking =
        document
        .getElementById('modalNoBooking')
        .textContent;
    
    if(!jam || !menit || !detik){

        alert(
            'Lengkapi jam terlebih dahulu'
        );

        return;
    }

    const tanggal =
        window.selectedData.tglPeriksa;
    
    const datetime =
        tanggal + 'T' + waktu;
    
    const currentMils =
        new Date(datetime).getTime();

    const payload = {

        no_rawat:
            window.selectedData.noRawat,

        kodebooking:
            kodebooking,

        taskid:
            taskid,

        waktu:
            currentMils

    };

    document
    .getElementById('payloadJson')
    .value =
        JSON.stringify(
            payload,
            null,
            4
        );
    
    document
    .getElementById('btnSendAntrol')
    .disabled = false;

});

document
.getElementById('btnSendAntrol')
.addEventListener('click', async function(){

    const payload =
        JSON.parse(
            document.getElementById('payloadJson').value
        );

    const response =
        await fetch(
            'api/push_antrol.php',
            {
                method: 'POST',
                headers: {
                    'Content-Type':'application/json'
                },
                body: JSON.stringify(payload)
            }
        );

    const hasil =
        await response.text();

    document
    .getElementById('responseArea')
    .value = hasil;

});

// ============================================================
//  RENDER HEADER TABLE (API)
// ============================================================
function renderHeaders() {
    if (headerData.length === 0) {
        headerTableBody.innerHTML = `
            <tr class="empty-row">
                <td colspan="3" style="padding:24px !important;">
                    <i class="fas fa-plus-circle" style="margin-right:8px; opacity:0.4;"></i>
                    Belum ada header. Klik "Tambah Header"
                </td>
            </tr>
        `;
        return;
    }

    let html = '';
    headerData.forEach((h, idx) => {
        html += `
            <tr data-header-index="${idx}">
                <td>
                    <input type="text" class="header-key" value="${escapeHtml(h.key)}" placeholder="Nama header …" />
                </td>
                <td>
                    <input type="text" class="header-value" value="${escapeHtml(h.value)}" placeholder="Nilai header …" />
                </td>
                <td style="text-align:center;">
                    <button class="btn-remove-header" data-index="${idx}" title="Hapus header">
                        <i class="fas fa-times"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    headerTableBody.innerHTML = html;

    // event hapus
    document.querySelectorAll('.btn-remove-header').forEach(btn => {
        btn.addEventListener('click', function() {
            const idx = parseInt(this.dataset.index);
            if (headerData.length <= 1) {
                showToast('Minimal 1 header diperlukan', 'fa-exclamation-triangle');
                return;
            }
            headerData.splice(idx, 1);
            renderHeaders();
            showToast('Header dihapus', 'fa-trash-alt');
        });
    });

    // event sync input -> state
    document.querySelectorAll('.header-key').forEach((inp, i) => {
        inp.addEventListener('input', function() {
            if (headerData[i]) headerData[i].key = this.value;
        });
    });
    document.querySelectorAll('.header-value').forEach((inp, i) => {
        inp.addEventListener('input', function() {
            if (headerData[i]) headerData[i].value = this.value;
        });
    });
}

// simple escape
function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
        .replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ============================================================
//  TAB SWITCHING
// ============================================================
tabs.forEach(tab => {
    tab.addEventListener('click', function() {
        const target = this.dataset.tab;
        tabs.forEach(t => t.classList.remove('active'));
        this.classList.add('active');
        Object.keys(panels).forEach(key => {
            panels[key].classList.toggle('active', key === target);
        });
        // refresh header render bila perlu
        if (target === 'api') {
            renderHeaders();
        }
    });
});

// ============================================================
//  SEARCH
// ============================================================
searchInput.addEventListener('input', function() {
    filterText = this.value;
    renderMonitoring();
});

// ============================================================
//  SERACH TANGGAL
// ============================================================

document
.getElementById('btnCariTanggal')
.addEventListener('click', async () => {

    await loadJsonData();
    renderMonitoring();

});

// ============================================================
//  REFRESH
// ============================================================
refreshBtn.addEventListener('click', async function() {
    // simulasi refresh: reset ke data default + update waktu
    await loadJsonData();
    filterText = '';
    searchInput.value = '';
    renderMonitoring();
    lastUpdateEl.textContent = nowString();
    showToast('Data diperbarui', 'fa-sync-alt');
});

// ============================================================
//  API: TAMBAH HEADER
// ============================================================
document.getElementById('addHeaderBtn').addEventListener('click', function() {
    headerData.push({ key: '', value: '' });
    renderHeaders();
    // scroll ke row baru
    const rows = headerTableBody.querySelectorAll('tr');
    if (rows.length > 0) {
        rows[rows.length - 1].scrollIntoView({ behavior: 'smooth', block: 'center' });
        // fokus input key
        const lastInput = rows[rows.length - 1].querySelector('.header-key');
        if (lastInput) setTimeout(() => lastInput.focus(), 300);
    }
});

// ============================================================
//  API: SIMPAN
// ============================================================
document.getElementById('saveApiBtn').addEventListener('click', function() {
    // sync data dari input (sudah via event listener)
    // validasi: tidak boleh ada key kosong (kecuali semua kosong)
    const emptyKeys = headerData.some(h => h.key.trim() === '' && h.value.trim() !== '');
    const emptyVals = headerData.some(h => h.key.trim() !== '' && h.value.trim() === '');

    if (emptyKeys) {
        showToast('Header dengan key kosong tidak valid', 'fa-exclamation-triangle');
        return;
    }
    if (emptyVals) {
        showToast('Header dengan value kosong tidak valid', 'fa-exclamation-triangle');
        return;
    }

    // simpan ke localStorage? untuk demo kita hanya tampilkan notifikasi
    console.log('📦 Header tersimpan:', JSON.stringify(headerData, null, 2));
    showToast('✅ Pengaturan API berhasil disimpan!', 'fa-check-circle');
});

// ============================================================
//  API: RESET
// ============================================================
document.getElementById('resetApiBtn').addEventListener('click', function() {
    loadJsonData().then(() => {
        renderHeaders();
    });
    showToast('Header direset ke default', 'fa-undo-alt');
});

// ============================================================
//  INIT
// ============================================================
function init() {
    // date
    const today = new Date().toISOString().split('T')[0];

    document.getElementById('tanggalAwal').value = today;
    document.getElementById('tanggalAkhir').value = today;

    lastUpdateEl.textContent = nowString();
    

    // render data
    renderMonitoring();
    renderHeaders();

    // auto-refresh setiap 60 detik (simulasi)
    setInterval(() => {
        lastUpdateEl.textContent = nowString();
    }, 60000);
}

(async () => {

    await loadJsonData();

    init();

})();
