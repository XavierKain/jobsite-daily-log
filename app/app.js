// ─── IndexedDB ───────────────────────────────────────────────
const DB_NAME = 'jobsite-daily-log';
const DB_VERSION = 1;
const STORE = 'reports';

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getAllReports() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const store = tx.objectStore(STORE);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveReportToDB(report) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    store.put(report);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function deleteReportFromDB(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    store.delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// ─── Service Worker ──────────────────────────────────────────
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/app/sw.js');
}

// ─── Offline Badge ───────────────────────────────────────────
function updateOnlineStatus() {
  const badge = document.getElementById('offline-badge');
  if (navigator.onLine) {
    badge.className = 'offline-badge online';
    badge.innerHTML = '<span class="w-2 h-2 rounded-full bg-green-500 inline-block"></span> Online';
  } else {
    badge.className = 'offline-badge offline';
    badge.innerHTML = '<span class="w-2 h-2 rounded-full bg-amber-500 inline-block"></span> Offline';
  }
}
window.addEventListener('online', updateOnlineStatus);
window.addEventListener('offline', updateOnlineStatus);
updateOnlineStatus();

// ─── Views ───────────────────────────────────────────────────
function showView(name) {
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  document.getElementById('view-' + name).classList.add('active');
  if (name === 'reports') loadReportsList();
}

// ─── Toast ───────────────────────────────────────────────────
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ─── Date Auto-fill ──────────────────────────────────────────
document.getElementById('log-date').valueAsDate = new Date();

// ─── Workers ─────────────────────────────────────────────────
let workerCount = 0;

function addWorkerRow(name, hours) {
  workerCount++;
  const div = document.createElement('div');
  div.className = 'worker-row';
  div.id = 'worker-' + workerCount;
  div.innerHTML =
    '<input type="text" placeholder="Name" value="' + (name || '') + '" class="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand focus:border-brand outline-none">' +
    '<input type="number" placeholder="Hrs" value="' + (hours || '') + '" class="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand focus:border-brand outline-none">' +
    '<button type="button" onclick="this.parentElement.remove()" class="text-red-400 hover:text-red-600 text-lg font-bold px-1">&times;</button>';
  document.getElementById('workers-list').appendChild(div);
}

// Start with one worker row
addWorkerRow();

function getWorkers() {
  const rows = document.querySelectorAll('.worker-row');
  const workers = [];
  rows.forEach((row) => {
    const inputs = row.querySelectorAll('input');
    const name = inputs[0].value.trim();
    const hours = inputs[1].value.trim();
    if (name) workers.push({ name, hours: hours || '0' });
  });
  return workers;
}

// ─── Photos ──────────────────────────────────────────────────
let photos = [];

document.getElementById('photo-input').addEventListener('change', async (e) => {
  const files = Array.from(e.target.files).slice(0, 5 - photos.length);
  for (const file of files) {
    if (photos.length >= 5) break;
    const base64 = await fileToBase64(file);
    photos.push(base64);
  }
  renderPhotoPreview();
});

function fileToBase64(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}

function renderPhotoPreview() {
  const container = document.getElementById('photo-preview');
  container.innerHTML = '';
  photos.forEach((src, i) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'relative inline-block';
    wrapper.innerHTML =
      '<img src="' + src + '" class="photo-thumb" alt="Photo ' + (i + 1) + '">' +
      '<button type="button" onclick="removePhoto(' + i + ')" class="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center">&times;</button>';
    container.appendChild(wrapper);
  });
}

function removePhoto(index) {
  photos.splice(index, 1);
  renderPhotoPreview();
}

// ─── Signature Pad ───────────────────────────────────────────
const canvas = document.getElementById('signature-pad');
const ctx = canvas.getContext('2d');
let isDrawing = false;

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = Math.min(rect.width, 400);
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function getPos(e) {
  const rect = canvas.getBoundingClientRect();
  const touch = e.touches ? e.touches[0] : e;
  return { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
}

canvas.addEventListener('mousedown', (e) => { isDrawing = true; ctx.beginPath(); const p = getPos(e); ctx.moveTo(p.x, p.y); canvas.classList.add('signing'); });
canvas.addEventListener('mousemove', (e) => { if (!isDrawing) return; const p = getPos(e); ctx.lineWidth = 2; ctx.strokeStyle = '#1e293b'; ctx.lineTo(p.x, p.y); ctx.stroke(); });
canvas.addEventListener('mouseup', () => { isDrawing = false; canvas.classList.remove('signing'); });
canvas.addEventListener('mouseleave', () => { isDrawing = false; canvas.classList.remove('signing'); });

canvas.addEventListener('touchstart', (e) => { e.preventDefault(); isDrawing = true; ctx.beginPath(); const p = getPos(e); ctx.moveTo(p.x, p.y); canvas.classList.add('signing'); }, { passive: false });
canvas.addEventListener('touchmove', (e) => { e.preventDefault(); if (!isDrawing) return; const p = getPos(e); ctx.lineWidth = 2; ctx.strokeStyle = '#1e293b'; ctx.lineTo(p.x, p.y); ctx.stroke(); }, { passive: false });
canvas.addEventListener('touchend', () => { isDrawing = false; canvas.classList.remove('signing'); });

function clearSignature() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function getSignatureData() {
  // Check if canvas is blank
  const blank = document.createElement('canvas');
  blank.width = canvas.width;
  blank.height = canvas.height;
  if (canvas.toDataURL() === blank.toDataURL()) return null;
  return canvas.toDataURL('image/png');
}

// ─── Form Data ───────────────────────────────────────────────
function getFormData() {
  return {
    id: Date.now().toString(),
    date: document.getElementById('log-date').value,
    projectName: document.getElementById('project-name').value.trim(),
    supervisor: document.getElementById('supervisor').value.trim(),
    weatherCondition: document.getElementById('weather-condition').value,
    weatherTemp: document.getElementById('weather-temp').value,
    workers: getWorkers(),
    workCompleted: document.getElementById('work-completed').value.trim(),
    materials: document.getElementById('materials').value.trim(),
    equipment: document.getElementById('equipment').value.trim(),
    incidents: document.getElementById('incidents').value.trim(),
    photos: photos.slice(),
    signature: getSignatureData(),
    createdAt: new Date().toISOString()
  };
}

function resetForm() {
  document.getElementById('log-form').reset();
  document.getElementById('log-date').valueAsDate = new Date();
  document.getElementById('workers-list').innerHTML = '';
  workerCount = 0;
  addWorkerRow();
  photos = [];
  renderPhotoPreview();
  clearSignature();
}

// ─── Save ────────────────────────────────────────────────────
async function saveReport() {
  const data = getFormData();
  if (!data.projectName) { showToast('Please enter a project name'); return; }
  await saveReportToDB(data);
  showToast('Report saved');
  resetForm();
}

async function saveAndGeneratePDF() {
  const data = getFormData();
  if (!data.projectName) { showToast('Please enter a project name'); return; }
  await saveReportToDB(data);
  generatePDF(data);
  showToast('Report saved & PDF generated');
  resetForm();
}

// ─── Reports List ────────────────────────────────────────────
async function loadReportsList() {
  const reports = await getAllReports();
  const container = document.getElementById('reports-list');
  const noReports = document.getElementById('no-reports');

  reports.sort((a, b) => new Date(b.date) - new Date(a.date));

  if (reports.length === 0) {
    container.innerHTML = '';
    noReports.classList.remove('hidden');
    return;
  }

  noReports.classList.add('hidden');
  container.innerHTML = reports.map((r) =>
    '<div class="report-card">' +
      '<div class="flex justify-between items-start">' +
        '<div>' +
          '<div class="font-semibold">' + escapeHtml(r.projectName) + '</div>' +
          '<div class="text-sm text-slate-500">' + r.date + ' &middot; ' + escapeHtml(r.supervisor || 'No supervisor') + '</div>' +
          '<div class="text-sm text-slate-400">' + r.workers.length + ' worker' + (r.workers.length !== 1 ? 's' : '') + ' &middot; ' + weatherLabel(r.weatherCondition) + ' ' + (r.weatherTemp ? r.weatherTemp + '°F' : '') + '</div>' +
        '</div>' +
        '<div class="flex gap-2">' +
          '<button onclick="generatePDF(getReportById(\'' + r.id + '\'))" class="text-xs bg-brand text-white px-3 py-1.5 rounded-lg hover:bg-brand-dark transition">PDF</button>' +
          '<button onclick="confirmDelete(\'' + r.id + '\')" class="text-xs bg-red-50 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-100 transition">Delete</button>' +
        '</div>' +
      '</div>' +
    '</div>'
  ).join('');
}

let _reportsCache = [];
async function getReportById(id) {
  if (_reportsCache.length === 0) _reportsCache = await getAllReports();
  return _reportsCache.find((r) => r.id === id);
}

// Make it globally accessible for inline onclick
window.getReportById = async function(id) {
  const reports = await getAllReports();
  const report = reports.find((r) => r.id === id);
  if (report) generatePDF(report);
};

async function confirmDelete(id) {
  if (confirm('Delete this report? This cannot be undone.')) {
    await deleteReportFromDB(id);
    _reportsCache = [];
    loadReportsList();
    showToast('Report deleted');
  }
}

// ─── Weather Helpers ─────────────────────────────────────────
function weatherLabel(condition) {
  const labels = { sunny: 'Sunny', cloudy: 'Cloudy', rain: 'Rain', wind: 'Wind' };
  return labels[condition] || condition;
}

function weatherIcon(condition) {
  const icons = { sunny: '\u2600', cloudy: '\u2601', rain: '\uD83C\uDF27', wind: '\uD83C\uDF2C' };
  return icons[condition] || '';
}

// ─── Utilities ───────────────────────────────────────────────
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ─── PDF Generation ──────────────────────────────────────────
function generatePDF(report) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = 210;
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  // Header bar
  doc.setFillColor(249, 115, 22); // brand orange
  doc.rect(0, 0, pageWidth, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('DAILY SITE LOG', margin, 12);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Jobsite Daily Log', margin, 20);

  // Logo placeholder area (right side of header)
  doc.setDrawColor(255, 255, 255);
  doc.setFillColor(255, 255, 255, 0.2);
  doc.roundedRect(pageWidth - margin - 30, 4, 30, 20, 2, 2, 'S');
  doc.setFontSize(7);
  doc.text('COMPANY LOGO', pageWidth - margin - 27, 16);

  y = 36;

  // Project info
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(report.projectName || 'Untitled Project', margin, y);
  y += 7;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text('Date: ' + report.date + '    |    Supervisor: ' + (report.supervisor || 'N/A') + '    |    Weather: ' + weatherIcon(report.weatherCondition) + ' ' + weatherLabel(report.weatherCondition) + ' ' + (report.weatherTemp ? report.weatherTemp + '\u00B0F' : ''), margin, y);
  y += 10;

  // Divider
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 6;

  // Section helper
  function addSection(title, content) {
    if (!content) return;
    if (y > 260) { doc.addPage(); y = margin; }
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text(title, margin, y);
    y += 5;
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    const lines = doc.splitTextToSize(content, contentWidth);
    doc.text(lines, margin, y);
    y += lines.length * 4 + 4;
  }

  // Workers table
  if (report.workers && report.workers.length > 0) {
    if (y > 250) { doc.addPage(); y = margin; }
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text('WORKERS ON SITE (' + report.workers.length + ')', margin, y);
    y += 6;

    doc.setFillColor(248, 250, 252);
    doc.rect(margin, y - 4, contentWidth, 6, 'F');
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text('Name', margin + 2, y);
    doc.text('Hours', margin + contentWidth - 20, y);
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    report.workers.forEach((w) => {
      if (y > 275) { doc.addPage(); y = margin; }
      doc.setFontSize(9);
      doc.text(w.name, margin + 2, y);
      doc.text(w.hours + 'h', margin + contentWidth - 20, y);
      y += 5;
    });
    y += 4;
  }

  // Content sections
  addSection('WORK COMPLETED', report.workCompleted);
  addSection('MATERIALS USED', report.materials);
  addSection('EQUIPMENT USED', report.equipment);
  addSection('INCIDENTS / SAFETY NOTES', report.incidents);

  // Photos
  if (report.photos && report.photos.length > 0) {
    if (y > 200) { doc.addPage(); y = margin; }
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text('PHOTOS', margin, y);
    y += 6;

    let photoX = margin;
    report.photos.forEach((photo, i) => {
      if (photoX + 55 > pageWidth - margin) {
        photoX = margin;
        y += 45;
      }
      if (y > 240) { doc.addPage(); y = margin; photoX = margin; }
      try {
        doc.addImage(photo, 'JPEG', photoX, y, 50, 40);
      } catch (e) {
        doc.setFontSize(8);
        doc.text('[Photo ' + (i + 1) + ']', photoX + 15, y + 20);
      }
      photoX += 55;
    });
    y += 48;
  }

  // Signature
  if (report.signature) {
    if (y > 240) { doc.addPage(); y = margin; }
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text('SIGNATURE', margin, y);
    y += 4;
    try {
      doc.addImage(report.signature, 'PNG', margin, y, 60, 25);
    } catch (e) { /* skip if error */ }
    y += 30;
    doc.setDrawColor(100, 116, 139);
    doc.line(margin, y, margin + 60, y);
    y += 4;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(report.supervisor || 'Supervisor', margin, y);
  }

  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(160, 174, 192);
    doc.text('Generated by Jobsite Daily Log — jobsite-daily-log', margin, 290);
    doc.text('Page ' + i + ' of ' + pageCount, pageWidth - margin - 20, 290);
  }

  const filename = 'daily-log-' + (report.date || 'report') + '-' + (report.projectName || 'project').replace(/\s+/g, '-').substring(0, 30) + '.pdf';
  doc.save(filename);
}
