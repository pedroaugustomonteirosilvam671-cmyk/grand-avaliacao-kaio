const appState = {
    veiculo: {
        vin: '98012345DEM00001',
        modelo: 'Fastback',
        posto: 'P14',
        turno: 'Turno 1'
    },
    componente: 'Porta dianteira esquerda',
    tipoDefeito: 'Risco / Arranhão',
    registros: [],
    inspecoes: 128,
    defeitos: 24,
    categorias: {
        risco: 11,
        amassado: 6,
        desalinhamento: 4,
        outros: 3
    },
    postos: {
        P14: 12,
        F22: 6,
        P15: 6
    }
};

// =========================================================
// NAVEGAÇÃO ENTRE AS 4 TELAS
// =========================================================
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.view-section');

function switchView(viewName) {
    navLinks.forEach(link => {
        link.classList.toggle('active', link.dataset.view === viewName);
    });

    sections.forEach(sec => {
        sec.classList.toggle('active', sec.id === `view-${viewName}`);
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        switchView(link.dataset.view);
    });
});

// =========================================================
// TELA 1: LOGIN -> INSPETOR
// =========================================================
document.getElementById('formLogin').addEventListener('submit', (e) => {
    e.preventDefault();
    switchView('inspetor');
});

// =========================================================
// TELA 2: ÁREA DO INSPETOR -> INICIAR INSPEÇÃO
// =========================================================
document.getElementById('formInspetor').addEventListener('submit', (e) => {
    e.preventDefault();

    appState.veiculo.vin = document.getElementById('inputVin').value;
    appState.veiculo.modelo = document.getElementById('selectModelo').value;
    appState.veiculo.posto = document.getElementById('selectPosto').value;
    appState.veiculo.turno = document.getElementById('selectTurno').value;

    document.getElementById('resumoVeiculoInspetor').innerHTML = `
        <span class="note-icon">◆</span>
        <div>
            <strong>Veículo selecionado: ${appState.veiculo.modelo}</strong>
            <span>VIN ${appState.veiculo.vin} • Posto ${appState.veiculo.posto} • ${appState.veiculo.turno}</span>
        </div>
    `;

    document.getElementById('badgeVeiculoDefeito').textContent =
        `${appState.veiculo.modelo.toUpperCase()} • VIN ${appState.veiculo.vin} • ${appState.veiculo.posto}`;

    appState.inspecoes += 1;
    document.getElementById('dashTotalInspecoes').textContent = appState.inspecoes;

    switchView('defeitos');
});

// =========================================================
// TELA 3: REGISTRO DE DEFEITOS (CHIPS E SALVAMENTO)
// =========================================================
function bindTabButtons(containerId, onSelect) {
    const container = document.getElementById(containerId);
    const buttons = container.querySelectorAll('.tab-button');

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            onSelect(btn.dataset.val);
        });
    });
}

bindTabButtons('gridComponente', (val) => appState.componente = val);
bindTabButtons('gridTipoDefeito', (val) => appState.tipoDefeito = val);

document.getElementById('formDefeito').addEventListener('submit', (e) => {
    e.preventDefault();

    const severidade = document.getElementById('selectSeveridade').value;
    const descricao = document.getElementById('txtDescricaoDefeito').value;
    const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    const registro = {
        componente: appState.componente,
        tipo: appState.tipoDefeito,
        severidade,
        descricao,
        modelo: appState.veiculo.modelo,
        posto: appState.veiculo.posto,
        hora
    };

    appState.registros.unshift(registro);
    appState.defeitos += 1;

    if (registro.tipo.includes('Risco')) appState.categorias.risco += 1;
    else if (registro.tipo === 'Amassado') appState.categorias.amassado += 1;
    else if (registro.tipo === 'Desalinhamento') appState.categorias.desalinhamento += 1;
    else appState.categorias.outros += 1;

    if (appState.postos[registro.posto] !== undefined) {
        appState.postos[registro.posto] += 1;
    }

    renderRegistros();
    updateDashboardMetrics();

    document.getElementById('txtDescricaoDefeito').value = '';
});

document.getElementById('btnLimparCampos').addEventListener('click', () => {
    document.getElementById('txtDescricaoDefeito').value = '';
    document.getElementById('selectSeveridade').value = 'Média';
});

function renderRegistros() {
    const listaSessao = document.getElementById('listaDefeitosSessao');
    const dashUltimos = document.getElementById('dashUltimosRegistros');
    const total = appState.registros.length;

    document.getElementById('sessaoCount').textContent = `${total} ${total === 1 ? 'REGISTRO' : 'REGISTROS'}`;

    const cardsHtml = appState.registros.map(reg => `
        <div class="member record-item">
            <div class="avatar">◆</div>
            <div>
                <strong>${reg.componente} — ${reg.tipo} (${reg.severidade})</strong>
                <span>${reg.descricao} • ${reg.modelo} (${reg.posto}) às ${reg.hora}</span>
            </div>
        </div>
    `).join('');

    listaSessao.innerHTML = cardsHtml;
    dashUltimos.innerHTML = cardsHtml;
}

function updateDashboardMetrics() {
    document.getElementById('dashTotalDefeitos').textContent = appState.defeitos;

    const total = appState.defeitos || 1;
    document.getElementById('valCatRisco').textContent = appState.categorias.risco;
    document.getElementById('barCatRisco').style.width = `${Math.round((appState.categorias.risco / total) * 100)}%`;

    document.getElementById('valCatAmassado').textContent = appState.categorias.amassado;
    document.getElementById('barCatAmassado').style.width = `${Math.round((appState.categorias.amassado / total) * 100)}%`;

    document.getElementById('valCatDesalinhamento').textContent = appState.categorias.desalinhamento;
    document.getElementById('barCatDesalinhamento').style.width = `${Math.round((appState.categorias.desalinhamento / total) * 100)}%`;

    document.getElementById('valCatOutros').textContent = appState.categorias.outros;
    document.getElementById('barCatOutros').style.width = `${Math.round((appState.categorias.outros / total) * 100)}%`;

    document.getElementById('valPostoP14').textContent = appState.postos.P14;
    document.getElementById('barPostoP14').style.width = `${Math.round((appState.postos.P14 / total) * 100)}%`;

    document.getElementById('valPostoF22').textContent = appState.postos.F22;
    document.getElementById('barPostoF22').style.width = `${Math.round((appState.postos.F22 / total) * 100)}%`;

    document.getElementById('valPostoP15').textContent = appState.postos.P15;
    document.getElementById('barPostoP15').style.width = `${Math.round((appState.postos.P15 / total) * 100)}%`;
}