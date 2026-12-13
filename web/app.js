const STORAGE_WHITELABEL_KEY = 'gerador_cracha_whitelabel_v1';

const DEFAULT_WHITELABEL = {
    empresa: 'Grupo Horizonte',
    corPrimaria: '#1e3a8a',
    logoSrc: '',
    versoSrc: ''
};

let whiteLabelState = { ...DEFAULT_WHITELABEL };

// ===== MAPEAMENTO DE CAMPOS =====
const bindInput = (inputId, viewId, transform = (v) => v) => {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.addEventListener('input', (e) => {
        const view = document.getElementById(viewId);
        if (view) view.innerText = transform(e.target.value) || '-';
    });
};

const bindDate = (inputId, viewId) => {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.addEventListener('change', (e) => {
        const val = e.target.value;
        if (!val) return;
        const [ano, mes, dia] = val.split('-');
        const view = document.getElementById(viewId);
        if (view) view.innerText = `${dia}/${mes}/${ano}`;
    });
};

function bindBadgeSet(suffix = '') {
    bindInput('nome' + suffix, 'v_nome' + suffix, (v) => v.toUpperCase());
    bindInput('funcao' + suffix, 'v_funcao' + suffix, (v) => v.toUpperCase());
    bindInput('unidade' + suffix, 'v_unidade' + suffix, (v) => v.toUpperCase());
    bindInput('setor' + suffix, 'v_setor' + suffix, (v) => v.toUpperCase());
    bindDate('data_cipa' + suffix, 'v_val_cipa' + suffix);
    bindDate('data_brigada' + suffix, 'v_val_brigada' + suffix);
}

function atualizarBadges(suffix = '') {
    const mapa = [
        { check: 'check_cipa', data: 'data_cipa', faixa: 'faixa_cipa', view: 'v_val_cipa' },
        { check: 'check_brigada', data: 'data_brigada', faixa: 'faixa_brigada', view: 'v_val_brigada' }
    ];

    mapa.forEach(({ check, data, faixa, view }) => {
        const checkEl = document.getElementById(check + suffix);
        if (!checkEl) return;
        const dataEl = document.getElementById(data + suffix);
        const faixaEl = document.getElementById(faixa + suffix);
        const viewEl = document.getElementById(view + suffix);
        const ativo = checkEl.checked;

        if (dataEl) dataEl.style.display = ativo ? 'block' : 'none';
        if (faixaEl) faixaEl.style.display = ativo ? 'flex' : 'none';
        if (!ativo && viewEl) viewEl.innerText = 'DD/MM/AAAA';
    });
}

function bindBadgeCheckboxes(suffix = '') {
    ['check_cipa', 'check_brigada'].forEach((id) => {
        const el = document.getElementById(id + suffix);
        if (el) el.addEventListener('change', () => atualizarBadges(suffix));
    });
}

// ===== ENQUADRAMENTO / ZOOM DA FOTO 3X4 =====
const zoomInput = document.getElementById('zoomFoto');
const panXInput = document.getElementById('panX');
const panYInput = document.getElementById('panY');
const zoomValor = document.getElementById('zoomValor');
const fotoPreview = document.getElementById('v_foto');

function aplicarEnquadramentoFoto() {
    if (!fotoPreview || !zoomInput || !panXInput || !panYInput) return;
    const scale = Number(zoomInput.value) / 100;
    const x = Number(panXInput.value);
    const y = Number(panYInput.value);

    fotoPreview.style.transform = `translate(${x}%, ${y}%) scale(${scale})`;
    if (zoomValor) zoomValor.textContent = `${zoomInput.value}%`;
}

function resetarEnquadramentoFoto() {
    if (zoomInput) zoomInput.value = '100';
    if (panXInput) panXInput.value = '0';
    if (panYInput) panYInput.value = '0';
    aplicarEnquadramentoFoto();
}

[zoomInput, panXInput, panYInput].forEach((el) => {
    if (el) el.addEventListener('input', aplicarEnquadramentoFoto);
});

document.getElementById('btnResetFoto')?.addEventListener('click', resetarEnquadramentoFoto);

document.getElementById('btnCarregarFoto')?.addEventListener('click', () => {
    document.getElementById('inputFoto')?.click();
});

document.getElementById('inputFoto')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        if (fotoPreview) {
            fotoPreview.src = reader.result;
            resetarEnquadramentoFoto();
        }
    };
    reader.readAsDataURL(file);
});

// ===== WHITE-LABEL NA INTERFACE =====
const wlEmpresaInput = document.getElementById('wl_empresa');
const wlCorInput = document.getElementById('wl_cor');
const wlCorHex = document.getElementById('wl_cor_hex');
const wlLogoInput = document.getElementById('wl_logo');
const wlVersoInput = document.getElementById('wl_verso');
const vLogoImg = document.getElementById('v_logo');
const vLogoTexto = document.getElementById('v_logo_texto');

function salvarWhiteLabel() {
    try {
        localStorage.setItem(STORAGE_WHITELABEL_KEY, JSON.stringify(whiteLabelState));
    } catch (_) {
        // Ignora caso exceda limite do storage com imagens grandes
    }
}

function aplicarWhiteLabel() {
    document.documentElement.style.setProperty('--cor-primaria', whiteLabelState.corPrimaria);

    if (wlEmpresaInput && document.activeElement !== wlEmpresaInput) {
        wlEmpresaInput.value = whiteLabelState.empresa;
    }
    if (wlCorInput) wlCorInput.value = whiteLabelState.corPrimaria;
    if (wlCorHex) wlCorHex.textContent = whiteLabelState.corPrimaria.toUpperCase();

    const nomeEmpresaLimpo = (whiteLabelState.empresa || 'EMPRESA').trim().toUpperCase();

    if (whiteLabelState.logoSrc) {
        if (vLogoImg) {
            vLogoImg.src = whiteLabelState.logoSrc;
            vLogoImg.style.display = 'block';
        }
        if (vLogoTexto) vLogoTexto.style.display = 'none';
    } else {
        if (vLogoImg) {
            vLogoImg.src = '';
            vLogoImg.style.display = 'none';
        }
        if (vLogoTexto) {
            vLogoTexto.textContent = nomeEmpresaLimpo;
            vLogoTexto.style.display = 'block';
        }
    }

    document.querySelectorAll('.verso').forEach((versoEl) => {
        versoEl.style.backgroundImage = whiteLabelState.versoSrc
            ? `url("${whiteLabelState.versoSrc}")`
            : 'none';
    });
}

function carregarWhiteLabel() {
    try {
        const salvo = localStorage.getItem(STORAGE_WHITELABEL_KEY);
        if (salvo) {
            whiteLabelState = { ...DEFAULT_WHITELABEL, ...JSON.parse(salvo) };
        }
    } catch (_) {
        whiteLabelState = { ...DEFAULT_WHITELABEL };
    }
    aplicarWhiteLabel();
}

wlEmpresaInput?.addEventListener('input', (e) => {
    whiteLabelState.empresa = e.target.value;
    aplicarWhiteLabel();
    salvarWhiteLabel();
});

wlCorInput?.addEventListener('input', (e) => {
    whiteLabelState.corPrimaria = e.target.value;
    aplicarWhiteLabel();
    salvarWhiteLabel();
});

document.getElementById('btnUploadLogo')?.addEventListener('click', () => wlLogoInput?.click());
document.getElementById('btnUploadVerso')?.addEventListener('click', () => wlVersoInput?.click());

wlLogoInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        whiteLabelState.logoSrc = reader.result;
        aplicarWhiteLabel();
        salvarWhiteLabel();
    };
    reader.readAsDataURL(file);
});

wlVersoInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        whiteLabelState.versoSrc = reader.result;
        aplicarWhiteLabel();
        salvarWhiteLabel();
    };
    reader.readAsDataURL(file);
});

document.getElementById('btnResetLogo')?.addEventListener('click', () => {
    whiteLabelState.logoSrc = '';
    if (wlLogoInput) wlLogoInput.value = '';
    aplicarWhiteLabel();
    salvarWhiteLabel();
});

document.getElementById('btnResetVerso')?.addEventListener('click', () => {
    whiteLabelState.versoSrc = '';
    if (wlVersoInput) wlVersoInput.value = '';
    aplicarWhiteLabel();
    salvarWhiteLabel();
});

document.getElementById('btnResetWhiteLabel')?.addEventListener('click', () => {
    whiteLabelState = { ...DEFAULT_WHITELABEL };
    if (wlLogoInput) wlLogoInput.value = '';
    if (wlVersoInput) wlVersoInput.value = '';
    localStorage.removeItem(STORAGE_WHITELABEL_KEY);
    aplicarWhiteLabel();
});

// ===== LIMPAR CAMPOS =====
function limparCamposColaborador() {
    const limpar = (id) => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    };

    limpar('nome');
    limpar('funcao');
    limpar('setor');

    const unidade = document.getElementById('unidade');
    if (unidade) unidade.value = 'Matriz-SP';

    const vNome = document.getElementById('v_nome');
    const vFuncao = document.getElementById('v_funcao');
    const vUnidade = document.getElementById('v_unidade');
    const vSetor = document.getElementById('v_setor');

    if (vNome) vNome.innerText = '-';
    if (vFuncao) vFuncao.innerText = '-';
    if (vUnidade) vUnidade.innerText = '-';
    if (vSetor) vSetor.innerText = '-';

    ['check_cipa', 'check_brigada'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.checked = false;
    });

    ['data_cipa', 'data_brigada'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
            el.value = '';
            el.style.display = 'none';
        }
    });

    atualizarBadges('');

    const fotoInput = document.getElementById('inputFoto');
    if (fotoInput) fotoInput.value = '';
    if (fotoPreview) fotoPreview.src = '';
    resetarEnquadramentoFoto();
}
const versoImg = document.getElementById('v_verso_img');
if (versoImg) {
    versoImg.src = whiteLabelState?.versoSrc || 'modelo-verso-cracha.jpeg';
}
// ===== FILA DE IMPRESSÃO =====
const STORAGE_FILA_KEY = 'gerador_cracha_fila_v1';
let filaCrachas = [];

const filaStatus = document.getElementById('filaStatus');
const filaLista = document.getElementById('filaLista');
const filaImpressao = document.getElementById('filaImpressao');
const conjuntoAtual = document.querySelector('.conjunto-cracha:not(.segundo)');

function salvarFila() {
    try {
        localStorage.setItem(STORAGE_FILA_KEY, JSON.stringify(filaCrachas));
    } catch (err) {
        console.warn('Não foi possível persistir a fila no storage (limite atingido):', err);
        alert('A fila está muito pesada (fotos em alta resolução) para ficar salva ao fechar o app, mas continua disponível nesta sessão.');
    }
}

function carregarFila() {
    try {
        const salvo = localStorage.getItem(STORAGE_FILA_KEY);
        if (salvo) {
            const parsed = JSON.parse(salvo);
            if (Array.isArray(parsed)) {
                filaCrachas = parsed;
            }
        }
    } catch (err) {
        console.warn('Erro ao ler fila salva:', err);
        filaCrachas = [];
    }
}

function atualizarFila() {
    const total = filaCrachas.length;
    const folhas = Math.ceil(total / 4);

    if (filaStatus) {
        filaStatus.textContent =
            total === 0
                ? '0 crachás na fila'
                : `${total} crachá${total === 1 ? '' : 's'} na fila • ${folhas} folha${folhas === 1 ? '' : 's'} A4 (4 por folha)`;
    }

    if (!filaLista) return;
    filaLista.innerHTML = '';

    filaCrachas.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'fila-item';
        div.innerHTML = `
      <span>${index + 1}. ${item.nome || 'Crachá sem nome'}</span>
      <button type="button" data-index="${index}">Remover</button>
    `;
        div.querySelector('button').addEventListener('click', () => {
            filaCrachas.splice(index, 1);
            salvarFila();
            atualizarFila();
        });
        filaLista.appendChild(div);
    });
}

function adicionarCrachaaFila() {
    if (!conjuntoAtual) return;
    const nome = (document.getElementById('nome')?.value || '').trim();
    const clone = conjuntoAtual.cloneNode(true);
    clone.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));

    filaCrachas.push({ nome, html: clone.outerHTML });
    salvarFila();
    atualizarFila();
    limparCamposColaborador();
}

function prepararImpressaoFila() {
    if (filaCrachas.length === 0) {
        alert('Adicione pelo menos um crachá à fila antes de imprimir.');
        return false;
    }

    filaImpressao.innerHTML = '';
    const conjuntos = filaCrachas
        .map((item) => {
            const temp = document.createElement('template');
            temp.innerHTML = item.html.trim();
            return temp.content.querySelector('.conjunto-cracha');
        })
        .filter(Boolean);

    for (let i = 0; i < conjuntos.length; i += 4) {
        const pagina = document.createElement('div');
        pagina.className = 'fila-pagina';

        conjuntos.slice(i, i + 4).forEach((conjunto) => {
            const item = document.createElement('div');
            item.className = 'fila-item-print';
            item.appendChild(conjunto.cloneNode(true));
            pagina.appendChild(item);
        });

        filaImpressao.appendChild(pagina);
    }

    return true;
}

document.getElementById('btnAdicionarFila')?.addEventListener('click', adicionarCrachaaFila);

document.getElementById('btnImprimirFila')?.addEventListener('click', () => {
    if (prepararImpressaoFila()) {
        document.body.classList.add('imprimindo-fila');
        window.print();
    }
});

window.addEventListener('afterprint', () => {
    document.body.classList.remove('imprimindo-fila');
    if (filaImpressao) {
        filaImpressao.innerHTML = '';
    }
});

document.getElementById('btnLimparFila')?.addEventListener('click', () => {
    if (!filaCrachas.length || confirm('Limpar todos os crachás da fila?')) {
        filaCrachas = [];
        localStorage.removeItem(STORAGE_FILA_KEY);
        atualizarFila();
    }
});

// ===== AÇÕES RÁPIDAS E FILA =====
document.getElementById('btnQuickAddFila')?.addEventListener('click', adicionarCrachaaFila);
document.getElementById('btnQuickImprimir')?.addEventListener('click', () => window.print());
document.getElementById('btnQuickLimpar')?.addEventListener('click', limparCamposColaborador);

document.getElementById('btnAdicionarFila')?.addEventListener('click', adicionarCrachaaFila);
document.getElementById('btnImprimirFila')?.addEventListener('click', () => {
    if (prepararImpressaoFila()) {
        document.body.classList.add('imprimindo-fila');
        window.print();
    }
});

window.addEventListener('afterprint', () => {
    document.body.classList.remove('imprimindo-fila');
    if (filaImpressao) {
        filaImpressao.innerHTML = '';
    }
});

document.getElementById('btnLimparFila')?.addEventListener('click', () => {
    if (!filaCrachas.length || confirm('Limpar todos os crachás da fila?')) {
        filaCrachas.length = 0;
        atualizarFila();
    }
});

// ===== INICIALIZAÇÃO =====
bindBadgeSet('');
bindBadgeCheckboxes('');
atualizarBadges('');
carregarWhiteLabel();
carregarFila();
atualizarFila();

// ===== PONTE DE AMBIENTE (WEB VS. GO WEBVIEW) =====
const AmbienteApp = {
    isDesktop() {
        return typeof window.goAppSalvarFila === 'function' || typeof window.goAppInfo === 'function';
    },

    nomeAmbiente() {
        return this.isDesktop() ? 'Desktop (Go WebView)' : 'Web (Navegador)';
    },

    async exportarFilaJson(fila) {
        const conteudo = JSON.stringify(fila, null, 2);

        if (typeof window.goAppSalvarFila === 'function') {
            return await window.goAppSalvarFila(conteudo);
        }

        // Fallback para navegador web: download direto de arquivo .json
        const blob = new Blob([conteudo], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'fila-crachas.json';
        a.click();
        URL.revokeObjectURL(url);
        return true;
    }
};

//redimensionar foto 3x4 antes de salvar em Base64
document.getElementById('inputFoto')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file || !fotoPreview) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
            const maxW = 400;
            const scale = Math.min(1, maxW / img.width);
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);

            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            fotoPreview.src = canvas.toDataURL('image/jpeg', 0.88);
        };
        img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
});