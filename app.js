/**
 * Quick Invoice - Schnelle Rechnungsgenerierung für Freelancer
 * Productivity Tool #5
 */

// State
let invoices = JSON.parse(localStorage.getItem('quickInvoice_invoices')) || [];
let currentInvoiceId = null;
let settings = JSON.parse(localStorage.getItem('quickInvoice_settings')) || {
    company: '',
    address: '',
    taxId: '',
    vatId: '',
    bank: '',
    vatRate: 19,
    dueDays: 14,
    prefix: 'RE-'
};

// DOM Elements
const invoiceForm = document.getElementById('invoice-form');
const emptyState = document.getElementById('empty-state');
const invoiceList = document.getElementById('invoice-list');

// Initialize
function init() {
    renderInvoiceList();
    setupEventListeners();
    updateFromAddress();
    
    // Set default dates
    const today = new Date();
    document.getElementById('invoice-date').valueAsDate = today;
    
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + settings.dueDays);
    document.getElementById('invoice-due').valueAsDate = dueDate;
    
    // Add first item row
    if (document.getElementById('items-container').children.length === 0) {
        addItemRow();
    }
}

// Event Listeners
function setupEventListeners() {
    // New invoice
    document.getElementById('new-invoice-btn').addEventListener('click', createNewInvoice);
    
    // Settings
    document.getElementById('settings-btn').addEventListener('click', openSettings);
    document.getElementById('close-settings').addEventListener('click', closeSettings);
    document.getElementById('save-settings').addEventListener('click', saveSettings);
    
    // Add item
    document.getElementById('add-item-btn').addEventListener('click', addItemRow);
    
    // Save invoice
    document.getElementById('save-invoice-btn').addEventListener('click', saveInvoice);
    
    // Preview
    document.getElementById('preview-btn').addEventListener('click', openPreview);
    document.getElementById('close-preview').addEventListener('click', closePreview);
    
    // Download PDF
    document.getElementById('download-pdf-btn').addEventListener('click', downloadPDF);
    
    // Delete
    document.getElementById('delete-invoice-btn').addEventListener('click', deleteInvoice);
    
    // Auto-generate invoice number
    document.getElementById('invoice-date').addEventListener('change', autoGenerateNumber);
}

// Create New Invoice
function createNewInvoice() {
    currentInvoiceId = null;
    
    // Clear form
    document.getElementById('invoice-number').value = '';
    document.getElementById('to-address').value = '';
    document.getElementById('invoice-notes').value = '';
    
    // Reset dates
    const today = new Date();
    document.getElementById('invoice-date').valueAsDate = today;
    
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + settings.dueDays);
    document.getElementById('invoice-due').valueAsDate = dueDate;
    
    // Clear items
    document.getElementById('items-container').innerHTML = '';
    addItemRow();
    
    // Update UI
    document.getElementById('delete-invoice-btn').classList.add('hidden');
    renderInvoiceList();
    autoGenerateNumber();
    
    showForm();
}

// Auto-generate Invoice Number
function autoGenerateNumber() {
    if (document.getElementById('invoice-number').value) return;
    
    const date = new Date(document.getElementById('invoice-date').value);
    const year = date.getFullYear();
    
    // Find next number
    const prefix = settings.prefix || 'RE-';
    const regex = new RegExp(`^${prefix}${year}-(\\d+)$`);
    let maxNum = 0;
    
    invoices.forEach(inv => {
        const match = inv.number.match(regex);
        if (match) {
            maxNum = Math.max(maxNum, parseInt(match[1]));
        }
    });
    
    document.getElementById('invoice-number').value = `${prefix}${year}-${String(maxNum + 1).padStart(3, '0')}`;
}

// Add Item Row
function addItemRow() {
    const container = document.getElementById('items-container');
    const row = document.createElement('div');
    row.className = 'item-row';
    row.innerHTML = `
        <span class="col-description"><input type="text" placeholder="Leistung beschreiben..." class="item-desc"></span>
        <span class="col-qty"><input type="number" value="1" min="1" class="item-qty"></span>
        <span class="col-price"><input type="number" placeholder="0,00" min="0" step="0.01" class="item-price"></span>
        <span class="col-total">€0,00</span>
        <span class="col-action"><button onclick="removeItemRow(this)"><i class="fas fa-times"></i></button></span>
    `;
    
    // Add event listeners for calculation
    row.querySelector('.item-qty').addEventListener('input', () => calculateItemTotal(row));
    row.querySelector('.item-price').addEventListener('input', () => calculateItemTotal(row));
    
    container.appendChild(row);
    calculateTotals();
}

// Remove Item Row
function removeItemRow(btn) {
    const row = btn.closest('.item-row');
    row.remove();
    calculateTotals();
}

// Calculate Item Total
function calculateItemTotal(row) {
    const qty = parseFloat(row.querySelector('.item-qty').value) || 0;
    const price = parseFloat(row.querySelector('.item-price').value) || 0;
    const total = qty * price;
    
    row.querySelector('.col-total').textContent = formatCurrency(total);
    calculateTotals();
}

// Calculate Totals
function calculateTotals() {
    const rows = document.querySelectorAll('.item-row');
    let subtotal = 0;
    
    rows.forEach(row => {
        const qty = parseFloat(row.querySelector('.item-qty').value) || 0;
        const price = parseFloat(row.querySelector('.item-price').value) || 0;
        subtotal += qty * price;
    });
    
    const vat = subtotal * (settings.vatRate / 100);
    const total = subtotal + vat;
    
    document.getElementById('subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('vat').textContent = formatCurrency(vat);
    document.getElementById('total').textContent = formatCurrency(total);
}

// Save Invoice
function saveInvoice() {
    const invoice = {
        id: currentInvoiceId || Date.now().toString(),
        number: document.getElementById('invoice-number').value || 'Unbenannt',
        date: document.getElementById('invoice-date').value,
        dueDate: document.getElementById('invoice-due').value,
        toAddress: document.getElementById('to-address').value,
        items: getItems(),
        notes: document.getElementById('invoice-notes').value,
        subtotal: parseCurrency(document.getElementById('subtotal').textContent),
        vat: parseCurrency(document.getElementById('vat').textContent),
        total: parseCurrency(document.getElementById('total').textContent),
        createdAt: new Date().toISOString()
    };
    
    if (currentInvoiceId) {
        const index = invoices.findIndex(i => i.id === currentInvoiceId);
        if (index !== -1) invoices[index] = invoice;
    } else {
        invoices.unshift(invoice);
        currentInvoiceId = invoice.id;
    }
    
    localStorage.setItem('quickInvoice_invoices', JSON.stringify(invoices));
    renderInvoiceList();
    
    document.getElementById('delete-invoice-btn').classList.remove('hidden');
    alert('Rechnung gespeichert!');
}

// Get Items from Form
function getItems() {
    const items = [];
    document.querySelectorAll('.item-row').forEach(row => {
        items.push({
            description: row.querySelector('.item-desc').value,
            quantity: parseFloat(row.querySelector('.item-qty').value) || 0,
            price: parseFloat(row.querySelector('.item-price').value) || 0
        });
    });
    return items;
}

// Load Invoice
function loadInvoice(id) {
    const invoice = invoices.find(i => i.id === id);
    if (!invoice) return;
    
    currentInvoiceId = id;
    
    document.getElementById('invoice-number').value = invoice.number;
    document.getElementById('invoice-date').value = invoice.date;
    document.getElementById('invoice-due').value = invoice.dueDate;
    document.getElementById('to-address').value = invoice.toAddress || '';
    document.getElementById('invoice-notes').value = invoice.notes || '';
    
    // Load items
    document.getElementById('items-container').innerHTML = '';
    if (invoice.items && invoice.items.length > 0) {
        invoice.items.forEach(item => {
            const container = document.getElementById('items-container');
            const row = document.createElement('div');
            row.className = 'item-row';
            row.innerHTML = `
                <span class="col-description"><input type="text" value="${escapeHtml(item.description)}" class="item-desc"></span>
                <span class="col-qty"><input type="number" value="${item.quantity}" min="1" class="item-qty"></span>
                <span class="col-price"><input type="number" value="${item.price}" min="0" step="0.01" class="item-price"></span>
                <span class="col-total">${formatCurrency(item.quantity * item.price)}</span>
                <span class="col-action"><button onclick="removeItemRow(this)"><i class="fas fa-times"></i></button></span>
            `;
            
            row.querySelector('.item-qty').addEventListener('input', () => calculateItemTotal(row));
            row.querySelector('.item-price').addEventListener('input', () => calculateItemTotal(row));
            
            container.appendChild(row);
        });
    } else {
        addItemRow();
    }
    
    calculateTotals();
    document.getElementById('delete-invoice-btn').classList.remove('hidden');
    renderInvoiceList();
    showForm();
}

// Delete Invoice
function deleteInvoice() {
    if (!confirm('Rechnung wirklich löschen?')) return;
    
    invoices = invoices.filter(i => i.id !== currentInvoiceId);
    localStorage.setItem('quickInvoice_invoices', JSON.stringify(invoices));
    
    currentInvoiceId = null;
    createNewInvoice();
    renderInvoiceList();
}

// Render Invoice List
function renderInvoiceList() {
    if (invoices.length === 0) {
        invoiceList.innerHTML = `
            <div class="empty-list">
                <i class="fas fa-folder-open"></i><br>
                Keine Rechnungen
            </div>
        `;
        return;
    }
    
    invoiceList.innerHTML = invoices.map(inv => `
        <div class="invoice-item ${inv.id === currentInvoiceId ? 'active' : ''}" onclick="loadInvoice('${inv.id}')">
            <div class="invoice-item-number">${escapeHtml(inv.number)}</div>
            <div class="invoice-item-meta">${formatDate(inv.date)} • Fällig: ${formatDate(inv.dueDate)}</div>
            <div class="invoice-item-amount">${formatCurrency(inv.total)}</div>
        </div>
    `).join('');
}

// Settings Modal
function openSettings() {
    document.getElementById('settings-company').value = settings.company;
    document.getElementById('settings-address').value = settings.address;
    document.getElementById('settings-tax-id').value = settings.taxId;
    document.getElementById('settings-vat-id').value = settings.vatId;
    document.getElementById('settings-bank').value = settings.bank;
    document.getElementById('settings-vat-rate').value = settings.vatRate;
    document.getElementById('settings-due-days').value = settings.dueDays;
    document.getElementById('settings-prefix').value = settings.prefix;
    
    document.getElementById('settings-modal').classList.remove('hidden');
}

function closeSettings() {
    document.getElementById('settings-modal').classList.add('hidden');
}

function saveSettings() {
    settings = {
        company: document.getElementById('settings-company').value,
        address: document.getElementById('settings-address').value,
        taxId: document.getElementById('settings-tax-id').value,
        vatId: document.getElementById('settings-vat-id').value,
        bank: document.getElementById('settings-bank').value,
        vatRate: parseFloat(document.getElementById('settings-vat-rate').value) || 19,
        dueDays: parseInt(document.getElementById('settings-due-days').value) || 14,
        prefix: document.getElementById('settings-prefix').value || 'RE-'
    };
    
    localStorage.setItem('quickInvoice_settings', JSON.stringify(settings));
    updateFromAddress();
    closeSettings();
}

function updateFromAddress() {
    const container = document.getElementById('from-address');
    
    if (!settings.company) {
        container.innerHTML = `
            <p class="placeholder-text">
                Deine Firmendaten in den Einstellungen hinterlegen
            </p>
        `;
        return;
    }
    
    container.innerHTML = `
        <strong>${escapeHtml(settings.company)}</strong><br>
        ${escapeHtml(settings.address).replace(/\n/g, '<br>')}<br>
        ${settings.taxId ? `St-Nr: ${escapeHtml(settings.taxId)}<br>` : ''}
        ${settings.vatId ? `USt-IdNr: ${escapeHtml(settings.vatId)}<br>` : ''}
    `;
}

// Preview Modal
function openPreview() {
    const preview = generatePreviewHTML();
    document.getElementById('preview-container').innerHTML = preview;
    document.getElementById('preview-modal').classList.remove('hidden');
}

function closePreview() {
    document.getElementById('preview-modal').classList.add('hidden');
}

function generatePreviewHTML() {
    const items = getItems();
    const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    const vat = subtotal * (settings.vatRate / 100);
    const total = subtotal + vat;
    
    const itemsHtml = items.map(item => `
        <tr>
            <td>${escapeHtml(item.description)}</td>
            <td class="text-right">${item.quantity}</td>
            <td class="text-right">${formatCurrency(item.price)}</td>
            <td class="text-right">${formatCurrency(item.quantity * item.price)}</td>
        </tr>
    `).join('');
    
    return `
        <div class="preview-header">
            <div class="preview-company">
                <h2>${escapeHtml(settings.company || 'Deine Firma')}</h2>
                <p>${escapeHtml(settings.address).replace(/\n/g, '<br>')}</p>
            </div>
            <div class="preview-title">
                <h1>RECHNUNG</h1>
                <p>Nr. ${escapeHtml(document.getElementById('invoice-number').value || '---')}</p>
            </div>
        </div>
        
        <div class="preview-addresses">
            <div class="preview-from">
                <div class="preview-label">Von</div>
                <p>${escapeHtml(settings.company || '---')}<br>
                ${escapeHtml(settings.address).replace(/\n/g, '<br>')}</p>
            </div>
            <div class="preview-to">
                <div class="preview-label">An</div>
                <p class="preview-to-text">${escapeHtml(document.getElementById('to-address').value || '---')}</p>
            </div>
        </div>
        
        <div class="preview-meta">
            <p><strong>Rechnungsdatum:</strong> ${formatDate(document.getElementById('invoice-date').value)}</p>
            <p><strong>Fällig am:</strong> ${formatDate(document.getElementById('invoice-due').value)}</p>
        </div>
        
        <div class="preview-items">
            <table class="preview-table">
                <thead>
                    <tr>
                        <th>Beschreibung</th>
                        <th class="text-right">Menge</th>
                        <th class="text-right">Preis</th>
                        <th class="text-right">Gesamt</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemsHtml}
                </tbody>
            </table>
        </div>
        
        <div class="preview-summary">
            <div class="preview-summary-row">
                <span>Zwischensumme:</span>
                <span>${formatCurrency(subtotal)}</span>
            </div>
            <div class="preview-summary-row">
                <span>MwSt (${settings.vatRate}%):</span>
                <span>${formatCurrency(vat)}</span>
            </div>
            <div class="preview-summary-row total">
                <span>Gesamtbetrag:</span>
                <span>${formatCurrency(total)}</span>
            </div>
        </div>
        
        <div class="preview-notes">
            <h4>Zahlungsinformationen</h4>
            <p>${escapeHtml(document.getElementById('invoice-notes').value || settings.bank || '')}</p>
        </div>
    `;
}

// Download PDF
function downloadPDF() {
    const preview = generatePreviewHTML();
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Rechnung ${document.getElementById('invoice-number').value || '---'}</title>
            <style>
                body { font-family: 'Times New Roman', serif; margin: 40px; color: #1a1a1a; }
                .preview-header { display: flex; justify-content: space-between; margin-bottom: 40px; }
                .preview-company h2 { margin: 0; }
                .preview-title { text-align: right; }
                .preview-title h1 { margin: 0; }
                .preview-addresses { display: flex; gap: 80px; margin-bottom: 30px; }
                .preview-label { font-size: 12px; text-transform: uppercase; color: #666; margin-bottom: 8px; }
                .preview-to-text { white-space: pre-line; }
                table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                th { text-align: left; padding: 10px; border-bottom: 2px solid #333; font-size: 12px; }
                td { padding: 10px; border-bottom: 1px solid #ddd; }
                .text-right { text-align: right; }
                .preview-summary { margin-top: 30px; text-align: right; }
                .preview-summary-row { display: flex; justify-content: flex-end; gap: 40px; margin: 8px 0; }
                .preview-summary-row.total { font-weight: bold; font-size: 18px; border-top: 2px solid #333; padding-top: 10px; margin-top: 15px; }
                .preview-notes { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; }
            </style>
        </head>
        <body>
            ${preview}
        </body>
        </html>
    `;
    
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rechnung_${document.getElementById('invoice-number').value || 'neu'}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Helper Functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('de-DE', {
        style: 'currency',
        currency: 'EUR'
    }).format(amount);
}

function parseCurrency(str) {
    return parseFloat(str.replace(/[^0-9,-]/g, '').replace(',', '.')) || 0;
}

function formatDate(dateStr) {
    if (!dateStr) return '---';
    return new Date(dateStr).toLocaleDateString('de-DE');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showForm() {
    invoiceForm.classList.remove('hidden');
    emptyState.classList.add('hidden');
}

// Expose to global scope
window.loadInvoice = loadInvoice;
window.removeItemRow = removeItemRow;

// Start
init();
