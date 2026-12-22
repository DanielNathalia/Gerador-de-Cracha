(() => {
  'use strict';

  const DESIGN_KEY = 'badge_studio_design_v1';
  const PRESETS_KEY = 'badge_studio_presets_v1';
  const DEFAULT_DESIGN = Object.freeze({
    style: 'classic', orientation: 'horizontal', companyName: '',
    primary: '#315efb', accent: '#14b8a6', font: 'Inter',
    logo: '', backMode: 'standard', backTitle: 'Este crachá é pessoal',
    backText: 'Se encontrado, por favor devolva à recepção.', backContact: '',
    backImage: '', backColor: '#f2f5fa',
    showMatricula: true, showSetor: true, showUnidade: true, showFoto: true, customFields: []
  });
  const FIELD_DEFS = [
    { key: 'nome', label: 'Nome', aliases: ['nome', 'nome completo', 'colaborador', 'funcionario', 'funcionário', 'name'] },
    { key: 'funcao', label: 'Cargo', aliases: ['cargo', 'funcao', 'função', 'cargo funcao', 'job', 'role'] },
    { key: 'matricula', label: 'Matrícula', aliases: ['matricula', 'matrícula', 'id', 'codigo', 'código', 'registro'] },
    { key: 'setor', label: 'Departamento', aliases: ['departamento', 'setor', 'area', 'área', 'department'] },
    { key: 'unidade', label: 'Unidade', aliases: ['unidade', 'local', 'filial', 'site'] }
  ];
  const $ = (id) => document.getElementById(id);
  const formIds = ['nome', 'funcao', 'matricula', 'setor', 'unidade'];
  let design = loadDesign();
  let currentPhoto = '';
  let queue = [];
  let csvData = null;
  let zoom = 1;
  let toastTimer = null;
  let saveTimer = null;

  function loadDesign() {
    try {
      const raw = localStorage.getItem(DESIGN_KEY);
      return raw ? { ...DEFAULT_DESIGN, ...JSON.parse(raw) } : { ...DEFAULT_DESIGN };
    } catch (_) { return { ...DEFAULT_DESIGN }; }
  }

  function safeColor(value, fallback) {
    return /^#[0-9a-f]{6}$/i.test(value || '') ? value : fallback;
  }

  function allFieldDefs() {
    const extras = design.customFields.map((field) => ({ key: `custom_${field.id}`, label: field.label || 'Campo extra', aliases: [field.label || ''] }));
    return [...FIELD_DEFS, ...extras];
  }

  function toast(message) {
    const el = $('toast');
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2800);
  }

  function saveCurrentDesign(showMessage = false) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(DESIGN_KEY, JSON.stringify(design));
        $('saveStatus').textContent = 'Visual salvo localmente';
      } catch (_) {
        $('saveStatus').textContent = 'Não foi possível salvar';
        if (showMessage) toast('O modelo ficou grande demais para salvar. Tente uma imagem menor.');
      }
    }, 150);
    if (showMessage) toast('Personalização salva neste dispositivo.');
  }

  function applyDesignToControls() {
    $('orientation').value = design.orientation;
    $('companyName').value = design.companyName;
    $('primaryColor').value = safeColor(design.primary, DEFAULT_DESIGN.primary);
    $('accentColor').value = safeColor(design.accent, DEFAULT_DESIGN.accent);
    $('fontFamily').value = ['Inter', 'Arial', 'Georgia', 'Trebuchet MS'].includes(design.font) ? design.font : 'Inter';
    $('backTitle').value = design.backTitle;
    $('backText').value = design.backText;
    $('backContact').value = design.backContact;
    $('backColor').value = safeColor(design.backColor, DEFAULT_DESIGN.backColor);
    $('toggleMatricula').checked = Boolean(design.showMatricula);
    $('toggleSetor').checked = Boolean(design.showSetor);
    $('toggleUnidade').checked = Boolean(design.showUnidade);
    $('toggleFoto').checked = Boolean(design.showFoto);
    document.querySelectorAll('.style-option').forEach((button) => {
      const selected = button.dataset.style === design.style;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    $('primaryHex').textContent = design.primary.toUpperCase();
    $('accentHex').textContent = design.accent.toUpperCase();
    $('backHex').textContent = design.backColor.toUpperCase();
    $('removeLogo').hidden = !design.logo;
    $('removeBackImage').hidden = !design.backImage;
    syncBackOptions();
    renderCustomFieldEditor();
    renderCustomInputFields();
    renderPreview();
  }

  function syncBackOptions() {
    const mode = document.querySelector('input[name="backMode"]:checked')?.value || 'standard';
    $('backTextOptions').hidden = mode !== 'standard';
    $('backImageOptions').hidden = mode !== 'image';
    $('backSampleOptions').hidden = mode !== 'sample';
  }

  function currentPerson() {
    return {
      nome: $('nome').value.trim(),
      funcao: $('funcao').value.trim(),
      matricula: $('matricula').value.trim(),
      setor: $('setor').value.trim(),
      unidade: $('unidade').value.trim(),
      customFields: design.customFields.map((field) => ({ id: field.id, label: field.label, value: document.querySelector(`[data-custom-input="${field.id}"]`)?.value.trim() || '' })),
      photo: currentPhoto
    };
  }

  function setText(id, text, fallback = '—') {
    $(id).textContent = text || fallback;
  }

  function renderCustomInputFields() {
    const host = $('customInputFields');
    const oldValues = Object.fromEntries([...host.querySelectorAll('[data-custom-input]')].map((input) => [input.dataset.customInput, input.value]));
    host.replaceChildren();
    design.customFields.forEach((field) => {
      const label = document.createElement('label');
      label.className = 'field field-wide';
      label.dataset.customField = field.id;
      const caption = document.createElement('span');
      caption.dataset.customLabel = field.id;
      caption.textContent = field.label || 'Campo extra';
      const input = document.createElement('input');
      input.type = 'text'; input.maxLength = 40; input.autocomplete = 'off';
      input.placeholder = 'Opcional'; input.dataset.customInput = field.id;
      input.value = oldValues[field.id] || '';
      input.addEventListener('input', () => renderPreview());
      label.append(caption, input); host.append(label);
    });
  }

  function renderCustomFieldEditor() {
    const host = $('customFieldsEditor');
    host.replaceChildren();
    design.customFields.forEach((field) => {
      const row = document.createElement('div'); row.className = 'custom-field-editor-row';
      const input = document.createElement('input'); input.type = 'text'; input.maxLength = 24; input.value = field.label; input.setAttribute('aria-label', 'Nome do campo extra');
      input.addEventListener('input', () => {
        field.label = input.value.slice(0, 24);
        const caption = [...document.querySelectorAll('[data-custom-label]')].find((node) => node.dataset.customLabel === field.id);
        if (caption) caption.textContent = field.label || 'Campo extra';
        renderPreview(); saveCurrentDesign();
      });
      const visible = document.createElement('input'); visible.type = 'checkbox'; visible.checked = field.visible !== false; visible.setAttribute('aria-label', `Mostrar ${field.label || 'campo extra'} no crachá`);
      visible.addEventListener('change', () => { field.visible = visible.checked; renderPreview(); saveCurrentDesign(); });
      const toggle = document.createElement('label'); toggle.className = 'custom-visible-toggle'; toggle.title = 'Mostrar no crachá'; toggle.append(visible, document.createTextNode('Mostrar'));
      const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'custom-field-remove'; remove.textContent = '×'; remove.setAttribute('aria-label', `Remover campo ${field.label || ''}`);
      remove.addEventListener('click', () => {
        design.customFields = design.customFields.filter((item) => item.id !== field.id);
        renderCustomFieldEditor(); renderCustomInputFields(); renderPreview(); saveCurrentDesign();
        if (csvData) renderCsvMapping();
      });
      row.append(input, toggle, remove); host.append(row);
    });
    $('btnAddCustomField').disabled = design.customFields.length >= 2;
  }

  function renderCustomBadgeFields(values = []) {
    const host = $('customBadgeFields'); host.replaceChildren();
    (values || []).forEach((value) => {
      const field = design.customFields.find((item) => item.id === value.id);
      if (!field || field.visible === false || !String(value.value || '').trim()) return;
      const item = document.createElement('div'); item.className = 'badge-detail custom-detail';
      const label = document.createElement('span'); label.textContent = (field.label || 'Campo extra').toLocaleUpperCase('pt-BR');
      const content = document.createElement('strong'); content.textContent = value.value;
      item.append(label, content); host.append(item);
    });
  }

  function renderPreview(person = currentPerson()) {
    const pair = $('badgePair');
    $('badgeStage').dataset.orientation = design.orientation;
    $('badgeStage').dataset.style = design.style;
    pair.style.setProperty('--badge-primary', safeColor(design.primary, DEFAULT_DESIGN.primary));
    pair.style.setProperty('--badge-accent', safeColor(design.accent, DEFAULT_DESIGN.accent));
    pair.style.setProperty('--badge-back-color', safeColor(design.backColor, DEFAULT_DESIGN.backColor));
    pair.style.setProperty('--badge-font', `"${design.font}", sans-serif`);
    setText('vNome', person.nome || 'Nome completo');
    setText('vFuncao', person.funcao || 'Cargo / função', '');
    $('vFuncao').hidden = !person.funcao;
    setText('vMatricula', person.matricula);
    setText('vSetor', person.setor);
    setText('vUnidade', person.unidade);
    document.querySelector('[data-detail="matricula"]').hidden = !design.showMatricula;
    document.querySelector('[data-detail="setor"]').hidden = !design.showSetor;
    document.querySelector('[data-detail="unidade"]').hidden = !design.showUnidade;
    $('photoFrame').hidden = !design.showFoto;
    $('vFoto').hidden = !person.photo || !design.showFoto;
    $('photoPlaceholder').hidden = Boolean(person.photo) || !design.showFoto;
    if (person.photo) $('vFoto').src = person.photo;
    $('vLogo').hidden = !design.logo;
    if (design.logo) $('vLogo').src = design.logo;
    $('vCompany').hidden = !design.companyName || Boolean(design.logo);
    renderCustomBadgeFields(person.customFields);
    $('vCompany').textContent = design.companyName;
    $('vBackCompany').hidden = !design.companyName;
    $('vBackCompany').textContent = design.companyName;
    setText('vBackTitle', design.backTitle || '');
    $('vBackTitle').hidden = !design.backTitle;
    setText('vBackText', design.backText || '');
    $('vBackText').hidden = !design.backText;
    $('vBackContact').hidden = !design.backContact;
    $('vBackContact').textContent = design.backContact;
    const imageMode = (design.backMode === 'image' && Boolean(design.backImage)) || design.backMode === 'sample';
    $('vBackImage').hidden = !imageMode;
    $('vBackImage').classList.toggle('is-sample', design.backMode === 'sample');
    $('backContent').hidden = imageMode;
    if (imageMode) $('vBackImage').src = design.backMode === 'sample' ? 'assets/examples/verso-grupo-horizonte.jpeg' : design.backImage;
    $('sizeCaption').textContent = design.orientation === 'horizontal' ? 'Tamanho cartão · 54 × 86 mm' : 'Tamanho cartão · 86 × 54 mm';
  }

  function setActiveFace(face) {
    $('badgePair').dataset.activeFace = face;
    $('showFront').classList.toggle('is-active', face === 'front');
    $('showBack').classList.toggle('is-active', face === 'back');
    $('showFront').setAttribute('aria-selected', String(face === 'front'));
    $('showBack').setAttribute('aria-selected', String(face === 'back'));
  }

  function getSafeImage(file, maxDimension = 1000) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) return reject(new Error('Selecione um arquivo de imagem válido.'));
      if (file.size > 8 * 1024 * 1024) return reject(new Error('A imagem deve ter até 8 MB.'));
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error('O arquivo não parece ser uma imagem válida.'));
        image.onload = () => {
          const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(image.width * scale));
          canvas.height = Math.max(1, Math.round(image.height * scale));
          const context = canvas.getContext('2d');
          if (!context) return reject(new Error('Não foi possível processar a imagem.'));
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/webp', .86));
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function handlePhoto(file, target) {
    if (!file) return;
    try {
      const data = await getSafeImage(file, target === 'person' ? 900 : 900);
      if (target === 'person') {
        currentPhoto = data;
        $('photoThumb').src = data;
        $('photoThumb').hidden = false;
        $('photoLabel').textContent = file.name;
        renderPreview();
      } else if (target === 'logo') {
        design.logo = data;
        $('removeLogo').hidden = false;
        saveCurrentDesign();
        renderPreview();
      } else {
        design.backImage = data;
        $('removeBackImage').hidden = false;
        document.querySelector('input[name="backMode"][value="image"]').checked = true;
        syncBackOptions();
        saveCurrentDesign();
        renderPreview();
      }
    } catch (error) { toast(error.message); }
  }

  function captureBadge(person) {
    renderPreview(person);
    const clone = $('badgeStage').cloneNode(true);
    clone.removeAttribute('id');
    clone.querySelectorAll('[id]').forEach((element) => element.removeAttribute('id'));
    clone.querySelectorAll('[aria-label]').forEach((element) => element.removeAttribute('aria-label'));
    return clone.outerHTML;
  }

  function collectCurrentBadge() {
    const person = currentPerson();
    if (!person.nome) {
      $('nome').focus();
      toast('Informe o nome antes de adicionar o crachá.');
      return null;
    }
    return { person, html: captureBadge(person), orientation: design.orientation };
  }

  function addCurrentToQueue() {
    const badge = collectCurrentBadge();
    if (!badge) return;
    queue.push(badge);
    updateQueue();
    clearForm();
    toast('Crachá adicionado à fila. Os dados do formulário foram limpos.');
  }

  function clearForm() {
    formIds.forEach((id) => { $(id).value = ''; });
    document.querySelectorAll('[data-custom-input]').forEach((input) => { input.value = ''; });
    $('inputFoto').value = '';
    $('photoThumb').src = '';
    $('photoThumb').hidden = true;
    $('photoLabel').textContent = 'Adicionar foto';
    currentPhoto = '';
    renderPreview();
  }

  function updateQueue() {
    const list = $('queueList');
    list.replaceChildren();
    $('queueCount').textContent = String(queue.length);
    $('queueEmpty').hidden = queue.length > 0;
    $('btnClearQueue').disabled = queue.length === 0;
    $('btnPrintQueue').disabled = queue.length === 0;
    const horizontal = queue.filter((item) => item.orientation === 'horizontal').length;
    const vertical = queue.length - horizontal;
    const pages = Math.ceil(horizontal / 4) + Math.ceil(vertical / 2);
    $('queuePaperCount').textContent = `${pages} ${pages === 1 ? 'folha A4 estimada' : 'folhas A4 estimadas'}`;
    queue.forEach((item, index) => {
      const li = document.createElement('li');
      li.className = 'queue-item';
      const avatar = document.createElement('span');
      avatar.className = 'queue-avatar';
      if (item.person.photo) {
        const image = document.createElement('img');
        image.src = item.person.photo;
        image.alt = '';
        avatar.append(image);
      } else avatar.textContent = initials(item.person.nome);
      const copy = document.createElement('span');
      copy.className = 'queue-item-copy';
      const name = document.createElement('strong');
      name.textContent = item.person.nome || 'Sem nome';
      const description = document.createElement('small');
      description.textContent = item.person.photo ? (item.person.funcao || item.person.unidade || 'Pronto para imprimir') : (item.person.funcao ? `${item.person.funcao} · sem foto` : 'Sem foto · pronto para imprimir');
      copy.append(name, description);
      const remove = document.createElement('button');
      remove.className = 'queue-remove';
      remove.type = 'button';
      remove.dataset.index = String(index);
      remove.setAttribute('aria-label', `Remover ${item.person.nome} da fila`);
      remove.textContent = '×';
      li.append(avatar, copy, remove);
      list.append(li);
    });
  }

  function initials(name) {
    return String(name || '?').trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase() || '?';
  }

  function printBadges(items) {
    if (!items.length) return;
    const area = $('printArea');
    area.replaceChildren();
    const groups = [
      { orientation: 'horizontal', capacity: 4, items: items.filter((item) => item.orientation === 'horizontal') },
      { orientation: 'vertical', capacity: 2, items: items.filter((item) => item.orientation === 'vertical') }
    ];
    groups.forEach((group) => {
      for (let offset = 0; offset < group.items.length; offset += group.capacity) {
        const sheet = document.createElement('section');
        sheet.className = 'print-sheet';
        sheet.dataset.orientation = group.orientation;
        group.items.slice(offset, offset + group.capacity).forEach((item) => {
          const cell = document.createElement('div');
          cell.className = 'print-item';
          const template = document.createElement('template');
          template.innerHTML = item.html;
          const stage = template.content.firstElementChild;
          if (stage) cell.append(stage);
          sheet.append(cell);
        });
        area.append(sheet);
      }
    });
    document.body.classList.add('is-printing');
    window.print();
  }

  function handlePrint() {
    if (queue.length) {
      printBadges(queue);
      return;
    }
    const item = collectCurrentBadge();
    if (!item) return;
    printBadges([item]);
  }

  window.addEventListener('afterprint', () => {
    document.body.classList.remove('is-printing');
    $('printArea').replaceChildren();
  });

  function setMode(mode) {
    const csv = mode === 'csv';
    $('manualPanel').hidden = csv;
    $('csvPanel').hidden = !csv;
    $('tabManual').classList.toggle('is-active', !csv);
    $('tabCsv').classList.toggle('is-active', csv);
    $('tabManual').setAttribute('aria-selected', String(!csv));
    $('tabCsv').setAttribute('aria-selected', String(csv));
  }

  function setSettingsTab(name) {
    const ids = { design: ['designTab', 'designSettings'], fields: ['fieldsTab', 'fieldSettings'], back: ['backTab', 'backSettings'] };
    Object.entries(ids).forEach(([key, [tabId, panelId]]) => {
      const active = key === name;
      $(tabId).classList.toggle('is-active', active);
      $(tabId).setAttribute('aria-selected', String(active));
      $(panelId).hidden = !active;
    });
  }

  function parseCsv(text) {
    const cleaned = text.replace(/^\uFEFF/, '');
    const firstLine = cleaned.split(/\r?\n/, 1)[0] || '';
    const countOutsideQuotes = (line, character) => {
      let quoted = false, count = 0;
      for (let i = 0; i < line.length; i += 1) {
        if (line[i] === '"' && line[i + 1] === '"' && quoted) { i += 1; continue; }
        if (line[i] === '"') quoted = !quoted;
        else if (line[i] === character && !quoted) count += 1;
      }
      return count;
    };
    const delimiter = countOutsideQuotes(firstLine, ';') > countOutsideQuotes(firstLine, ',') ? ';' : ',';
    const rows = [];
    let row = [], cell = '', quoted = false;
    for (let i = 0; i < cleaned.length; i += 1) {
      const char = cleaned[i];
      if (char === '"' && quoted && cleaned[i + 1] === '"') { cell += '"'; i += 1; }
      else if (char === '"') quoted = !quoted;
      else if (char === delimiter && !quoted) { row.push(cell.trim()); cell = ''; }
      else if ((char === '\n' || char === '\r') && !quoted) {
        if (char === '\r' && cleaned[i + 1] === '\n') i += 1;
        row.push(cell.trim());
        if (row.some((value) => value !== '')) rows.push(row);
        row = []; cell = '';
      } else cell += char;
    }
    row.push(cell.trim());
    if (row.some((value) => value !== '')) rows.push(row);
    if (rows.length < 2) throw new Error('O CSV precisa ter cabeçalho e pelo menos uma linha de dados.');
    const headers = rows[0].map((header, index) => header || `Coluna ${index + 1}`);
    const dataRows = rows.slice(1).map((values) => headers.map((_, index) => values[index] || ''));
    return { headers, rows: dataRows };
  }

  function normalizeHeader(header) {
    return String(header).toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[_-]+/g, ' ').trim();
  }

  function detectMapping(headers) {
    const fields = allFieldDefs();
    const mapping = Object.fromEntries(fields.map((field) => [field.key, '']));
    const usedColumns = new Set();

    fields.forEach((field) => {
      const label = normalizeHeader(field.label);
      const index = headers.findIndex((header, column) => !usedColumns.has(column) && normalizeHeader(header) === label);
      if (index >= 0) {
        mapping[field.key] = String(index);
        usedColumns.add(index);
      }
    });

    fields.forEach((field) => {
      if (mapping[field.key] !== '') return;
      const aliases = field.aliases.map(normalizeHeader).filter(Boolean);
      const index = headers.findIndex((header, column) => !usedColumns.has(column) && aliases.includes(normalizeHeader(header)));
      if (index >= 0) {
        mapping[field.key] = String(index);
        usedColumns.add(index);
      }
    });

    return mapping;
  }

  function renderCsvMapping() {
    if (!csvData) return;
    const host = $('mappingControls');
    host.replaceChildren();
    const mapping = detectMapping(csvData.headers);
    allFieldDefs().forEach((field) => {
      const row = document.createElement('label');
      row.className = 'mapping-control';
      const label = document.createElement('span');
      label.textContent = field.label + (field.key === 'nome' ? ' *' : '');
      const select = document.createElement('select');
      select.dataset.field = field.key;
      const none = document.createElement('option');
      none.value = '';
      none.textContent = 'Ignorar';
      select.append(none);
      csvData.headers.forEach((header, index) => {
        const option = document.createElement('option');
        option.value = String(index);
        option.textContent = header;
        select.append(option);
      });
      select.value = mapping[field.key];
      select.addEventListener('change', updateCsvSummary);
      row.append(label, select);
      host.append(row);
    });
    const head = $('csvPreviewHead');
    const body = $('csvPreviewBody');
    head.replaceChildren(); body.replaceChildren();
    const headerRow = document.createElement('tr');
    csvData.headers.slice(0, 5).forEach((header) => { const th = document.createElement('th'); th.textContent = header; headerRow.append(th); });
    head.append(headerRow);
    csvData.rows.slice(0, 3).forEach((values) => {
      const tr = document.createElement('tr');
      csvData.headers.slice(0, 5).forEach((_, index) => { const td = document.createElement('td'); td.textContent = values[index] || '—'; tr.append(td); });
      body.append(tr);
    });
    $('csvMapping').hidden = false;
    updateCsvSummary();
  }

  function getCsvMapping() {
    return Object.fromEntries([...document.querySelectorAll('.mapping-control select')].map((select) => [select.dataset.field, select.value]));
  }

  function updateCsvSummary() {
    if (!csvData) return;
    const mapping = getCsvMapping();
    const nameColumn = mapping.nome;
    const valid = nameColumn === '' ? 0 : csvData.rows.filter((row) => (row[Number(nameColumn)] || '').trim()).length;
    const missing = csvData.rows.length - valid;
    $('csvSummary').textContent = `${csvData.rows.length} linhas · ${valid} com nome preenchido`;
    $('csvWarning').hidden = missing === 0;
    $('csvWarning').textContent = missing ? `${missing} linha(s) sem nome serão ignoradas.` : '';
    $('btnQueueCsv').disabled = valid === 0;
  }

  function importCsvToQueue() {
    if (!csvData) return;
    const mapping = getCsvMapping();
    if (mapping.nome === '') { toast('Associe uma coluna ao campo Nome.'); return; }
    const validRows = csvData.rows.filter((row) => (row[Number(mapping.nome)] || '').trim());
    if (!validRows.length) { toast('Não há linhas com nome para adicionar.'); return; }
    const original = currentPerson();
    validRows.forEach((row) => {
      const person = {};
      FIELD_DEFS.forEach((field) => {
        const index = mapping[field.key];
        person[field.key] = index === '' ? '' : String(row[Number(index)] || '').trim();
      });
      person.customFields = design.customFields.map((field) => {
        const index = mapping[`custom_${field.id}`];
        return { id: field.id, label: field.label, value: index === undefined || index === '' ? '' : String(row[Number(index)] || '').trim() };
      });
      person.photo = '';
      queue.push({ person, html: captureBadge(person), orientation: design.orientation });
    });
    renderPreview(original);
    updateQueue();
    toast(`${validRows.length} crachá(s) adicionado(s) à fila. O conteúdo do CSV não foi salvo.`);
  }

  function clearCsv() {
    csvData = null;
    $('csvFile').value = '';
    $('csvMapping').hidden = true;
    $('mappingControls').replaceChildren();
  }

  function downloadSampleCsv() {
    const content = 'nome,cargo,matricula,departamento,unidade\nAna Souza,Analista de RH,001,Pessoas,Matriz\nBruno Lima,Técnico de Segurança,002,Operações,Unidade Norte\n';
    const url = URL.createObjectURL(new Blob(['\uFEFF', content], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url; link.download = 'exemplo-crachas.csv'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function readPresets() {
    try {
      const parsed = JSON.parse(localStorage.getItem(PRESETS_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) { return []; }
  }

  function refreshPresetList(selectedId = '') {
    const select = $('savedDesigns');
    select.replaceChildren();
    const presets = readPresets();
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = presets.length ? 'Escolha um modelo salvo' : 'Nenhum modelo salvo';
    select.append(placeholder);
    presets.forEach((preset) => {
      const option = document.createElement('option');
      option.value = preset.id;
      option.textContent = preset.name;
      select.append(option);
    });
    select.value = selectedId;
  }

  function savePreset(name) {
    const presets = readPresets();
    if (!name || !name.trim()) return;
    const preset = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: name.trim().slice(0, 32), design: { ...design } };
    presets.push(preset);
    try {
      localStorage.setItem(PRESETS_KEY, JSON.stringify(presets));
      refreshPresetList(preset.id);
      toast('Modelo visual salvo neste dispositivo.');
    } catch (_) { toast('Não foi possível salvar. Remova imagens grandes ou outros modelos.'); }
  }

  function loadPreset(id) {
    if (!id) return;
    const preset = readPresets().find((item) => item.id === id);
    if (!preset) return;
    design = { ...DEFAULT_DESIGN, ...preset.design };
    applyDesignToControls();
    saveCurrentDesign();
    toast(`Modelo “${preset.name}” aplicado.`);
  }

  function bindDesignControls() {
    const bindings = [
      ['orientation', 'orientation', 'change'], ['companyName', 'companyName', 'input'],
      ['primaryColor', 'primary', 'input'], ['accentColor', 'accent', 'input'],
      ['fontFamily', 'font', 'change'], ['backTitle', 'backTitle', 'input'],
      ['backText', 'backText', 'input'], ['backContact', 'backContact', 'input'],
      ['backColor', 'backColor', 'input'], ['toggleMatricula', 'showMatricula', 'change'],
      ['toggleSetor', 'showSetor', 'change'], ['toggleUnidade', 'showUnidade', 'change'],
      ['toggleFoto', 'showFoto', 'change']
    ];
    bindings.forEach(([id, key, eventName]) => {
      $(id).addEventListener(eventName, (event) => {
        design[key] = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
        if (key === 'primary') $('primaryHex').textContent = design.primary.toUpperCase();
        if (key === 'accent') $('accentHex').textContent = design.accent.toUpperCase();
        if (key === 'backColor') $('backHex').textContent = design.backColor.toUpperCase();
        renderPreview(); saveCurrentDesign();
      });
    });
    document.querySelectorAll('.style-option').forEach((button) => button.addEventListener('click', () => {
      design.style = button.dataset.style;
      document.querySelectorAll('.style-option').forEach((item) => {
        const selected = item === button;
        item.classList.toggle('is-selected', selected);
        item.setAttribute('aria-pressed', String(selected));
      });
      renderPreview(); saveCurrentDesign();
    }));
    document.querySelectorAll('input[name="backMode"]').forEach((radio) => radio.addEventListener('change', () => {
      design.backMode = radio.value; syncBackOptions(); renderPreview(); saveCurrentDesign();
    }));
  }

  function bindEvents() {
    formIds.forEach((id) => $(id).addEventListener('input', () => renderPreview()));
    $('inputFoto').addEventListener('change', (event) => handlePhoto(event.target.files?.[0], 'person'));
    $('logoFile').addEventListener('change', (event) => handlePhoto(event.target.files?.[0], 'logo'));
    $('backFile').addEventListener('change', (event) => handlePhoto(event.target.files?.[0], 'back'));
    $('btnAddQueue').addEventListener('click', addCurrentToQueue);
    $('btnClearForm').addEventListener('click', clearForm);
    $('btnPrintTop').addEventListener('click', handlePrint);
    $('btnPrintQueue').addEventListener('click', () => printBadges(queue));
    $('btnClearQueue').addEventListener('click', () => {
      if (!queue.length) return;
      queue = []; updateQueue(); toast('Fila limpa.');
    });
    $('queueList').addEventListener('click', (event) => {
      const button = event.target.closest('.queue-remove');
      if (!button) return;
      queue.splice(Number(button.dataset.index), 1); updateQueue();
    });
    $('tabManual').addEventListener('click', () => setMode('manual'));
    $('tabCsv').addEventListener('click', () => setMode('csv'));
    $('designTab').addEventListener('click', () => setSettingsTab('design'));
    $('fieldsTab').addEventListener('click', () => setSettingsTab('fields'));
    $('backTab').addEventListener('click', () => setSettingsTab('back'));
    $('showFront').addEventListener('click', () => setActiveFace('front'));
    $('showBack').addEventListener('click', () => setActiveFace('back'));
    $('zoomIn').addEventListener('click', () => setZoom(Math.min(1.3, zoom + .1)));
    $('zoomOut').addEventListener('click', () => setZoom(Math.max(.6, zoom - .1)));
    $('btnAddCustomField').addEventListener('click', () => {
      if (design.customFields.length >= 2) return;
      design.customFields.push({ id: `field-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, label: `Campo ${design.customFields.length + 1}`, visible: true });
      renderCustomFieldEditor(); renderCustomInputFields(); renderPreview(); saveCurrentDesign();
      if (csvData) renderCsvMapping();
    });
    $('btnSaveDesign').addEventListener('click', () => {
      $('presetName').value = `Meu modelo ${readPresets().length + 1}`;
      $('saveDesignDialog').showModal();
      $('presetName').focus();
    });
    $('saveDesignForm').addEventListener('submit', (event) => {
      event.preventDefault();
      savePreset($('presetName').value);
      $('saveDesignDialog').close();
    });
    ['closeSaveDialog', 'cancelSaveDesign'].forEach((id) => $(id).addEventListener('click', () => $('saveDesignDialog').close()));
    $('savedDesigns').addEventListener('change', (event) => loadPreset(event.target.value));
    $('btnResetDesign').addEventListener('click', () => {
      design = { ...DEFAULT_DESIGN };
      $('logoFile').value = ''; $('backFile').value = '';
      applyDesignToControls(); saveCurrentDesign(); toast('Personalização restaurada.');
    });
    $('removeLogo').addEventListener('click', () => {
      design.logo = ''; $('logoFile').value = ''; $('removeLogo').hidden = true; renderPreview(); saveCurrentDesign();
    });
    $('removeBackImage').addEventListener('click', () => {
      design.backImage = ''; design.backMode = 'standard'; $('backFile').value = ''; $('removeBackImage').hidden = true;
      document.querySelector('input[name="backMode"][value="standard"]').checked = true;
      syncBackOptions(); renderPreview(); saveCurrentDesign();
    });
    $('csvFile').addEventListener('change', async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) { toast('O CSV deve ter até 5 MB.'); event.target.value = ''; return; }
      try {
        csvData = parseCsv(await file.text());
        renderCsvMapping();
        toast('Arquivo carregado localmente. Revise o mapeamento das colunas.');
      } catch (error) { clearCsv(); toast(error.message || 'Não foi possível ler o CSV.'); }
    });
    $('btnQueueCsv').addEventListener('click', importCsvToQueue);
    $('btnCloseCsv').addEventListener('click', clearCsv);
    $('btnSampleCsv').addEventListener('click', downloadSampleCsv);
  }

  function setZoom(value) {
    zoom = Math.round(value * 10) / 10;
    $('badgeStage').style.setProperty('--zoom', String(zoom));
    $('zoomLabel').textContent = `${Math.round(zoom * 100)}%`;
  }

  function init() {
    design.primary = safeColor(design.primary, DEFAULT_DESIGN.primary);
    design.accent = safeColor(design.accent, DEFAULT_DESIGN.accent);
    design.backColor = safeColor(design.backColor, DEFAULT_DESIGN.backColor);
    design.customFields = Array.isArray(design.customFields) ? design.customFields.slice(0, 2).map((field, index) => ({ id: String(field.id || `field-${index + 1}`), label: String(field.label || `Campo ${index + 1}`).slice(0, 24), visible: field.visible !== false })) : [];
    applyDesignToControls();
    refreshPresetList();
    bindDesignControls();
    bindEvents();
    setActiveFace('front');
    setZoom(1.2);
    updateQueue();
  }

  init();
})();
