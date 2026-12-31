// ========================================
// IMPORTAÇÕES
// ========================================
import { state, categories } from './estado.js';
import { total, renderReports } from './dashboard.js';

const $ = id => document.getElementById(id);

// ========================================
// FILTRO DE PERÍODO
// ========================================
$('period').onchange = renderReports;

// ========================================
// PROTEGER CÉLULA DO CSV
// ========================================
function cell(value) {
    let text = String(value);

    // impede que o Excel execute como fórmula
    if (/^[=+\-@\t\r]/.test(text)) {
        text = "'" + text;
    }

    return '"' + text.replace(/"/g, '""') + '"';
}

// ========================================
// GERAR CSV
// ========================================
function csv() {
    const head = [
        'Data',
        'Responsável',
        ...categories.map(c => c[1]),
        'Total'
    ];

    const records = Object.values(state.data)
        .filter(r => r && r.date && r.counts)
        .sort((a, b) =>
            b.date.localeCompare(a.date) ||
            a.operator.localeCompare(b.operator)
        );

    const rows = records.map(r => [
        r.date,
        r.operator || '',
        ...categories.map(([id]) => Number(r.counts[id]) || 0),
        total(r)
    ]);

    return '\uFEFF' + [head, ...rows]
        .map(row => row.map(cell).join(';'))
        .join('\r\n');
}

// ========================================
// BAIXAR ARQUIVO
// ========================================
function downloadCSV() {
    const blob = new Blob([csv()], { type: 'text/csv;charset=utf-8;' });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = 'historico_chamados_bighub.csv';
    a.click();

    URL.revokeObjectURL(url);
}

// ========================================
// BOTÕES DE EXPORTAÇÃO
// ========================================
$('exportHistory').addEventListener('click', downloadCSV);
$('exportReport').addEventListener('click', downloadCSV);