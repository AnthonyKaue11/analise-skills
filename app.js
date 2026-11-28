(() => {
  const data = (window.PAPELARIA_VENDAS || []).map((row) => ({
    ...row,
    quantity: Number(row.quantidade),
    value: Number(row.valor_venda),
  }));
  const pageSize = 8;
  let currentPage = 0;
  let visibleRows = [];

  const $ = (id) => document.getElementById(id);
  const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const integer = new Intl.NumberFormat('pt-BR');
  const monthName = new Intl.DateTimeFormat('pt-BR', { month: 'short' });
  const fullDate = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

  function setOptions(select, values) {
    [...new Set(values)].sort((a, b) => a.localeCompare(b, 'pt-BR')).forEach((value) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value;
      select.append(option);
    });
  }

  function aggregate(rows, key, metric) {
    const result = new Map();
    rows.forEach((row) => result.set(row[key], (result.get(row[key]) || 0) + metric(row)));
    return [...result.entries()].sort((a, b) => b[1] - a[1]);
  }

  function renderBars(container, values, formatValue) {
    container.replaceChildren();
    if (!values.length) return;
    const max = Math.max(...values.map(([, value]) => value), 1);
    values.forEach(([label, value], index) => {
      const row = document.createElement('div');
      row.className = 'bar-row';
      const name = document.createElement('span');
      name.className = 'bar-label';
      name.textContent = label;
      const track = document.createElement('div');
      track.className = 'bar-track';
      track.setAttribute('aria-hidden', 'true');
      const fill = document.createElement('div');
      fill.className = 'bar-fill';
      fill.style.width = `${Math.max(value / max * 100, 1)}%`;
      track.append(fill);
      const amount = document.createElement('span');
      amount.className = 'bar-value';
      amount.textContent = formatValue(value);
      row.append(name, track, amount);
      row.setAttribute('aria-label', `${label}: ${formatValue(value)}`);
      container.append(row);
    });
  }

  function renderMonthly(rows) {
    const container = $('monthly-chart');
    container.replaceChildren();
    const groups = new Map();
    rows.forEach((row) => {
      const key = row.data.slice(0, 7);
      groups.set(key, (groups.get(key) || 0) + row.value);
    });
    const months = [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
    if (!months.length) {
      container.textContent = 'Sem vendas neste período';
      container.classList.add('chart-empty');
      return;
    }
    container.classList.remove('chart-empty');
    const max = Math.max(...months.map(([, value]) => value), 1);
    months.forEach(([key, value]) => {
      const [year, month] = key.split('-').map(Number);
      const label = monthName.format(new Date(year, month - 1, 1)).replace('.', '');
      const column = document.createElement('div');
      column.className = 'month-column';
      const valueLabel = document.createElement('span');
      valueLabel.className = 'month-value';
      valueLabel.textContent = money.format(value);
      const bar = document.createElement('span');
      bar.className = 'month-bar';
      column.style.setProperty('--bar-height', `${Math.max(value / max * 112, 5)}px`);
      bar.title = `${label}: ${money.format(value)}`;
      const monthLabel = document.createElement('span');
      monthLabel.className = 'month-label';
      monthLabel.textContent = label;
      column.append(valueLabel, bar, monthLabel);
      column.setAttribute('aria-label', `${label} ${year}: ${money.format(value)}`);
      container.append(column);
    });
  }

  function renderProducts(rows) {
    const container = $('products-list');
    container.replaceChildren();
    const products = aggregate(rows, 'produto', (row) => row.quantity).slice(0, 4);
    products.forEach(([name, quantity], index) => {
      const item = document.createElement('div');
      item.className = 'product-item';
      item.setAttribute('role', 'listitem');
      const rank = document.createElement('span');
      rank.className = 'product-rank';
      rank.textContent = String(index + 1).padStart(2, '0');
      const info = document.createElement('span');
      info.className = 'product-info';
      const productName = document.createElement('span');
      productName.className = 'product-name';
      productName.textContent = name;
      const count = document.createElement('span');
      count.className = 'product-count';
      count.textContent = `${integer.format(quantity)} ${quantity === 1 ? 'unidade' : 'unidades'}`;
      info.append(productName, count);
      item.append(rank, info);
      container.append(item);
    });
    if (!products.length) container.textContent = 'Sem produtos neste período';
  }

  function createCell(text, className = '') {
    const cell = document.createElement('td');
    cell.textContent = text;
    if (className) cell.className = className;
    return cell;
  }

  function renderTable() {
    const body = $('sales-table');
    body.replaceChildren();
    const pages = Math.ceil(visibleRows.length / pageSize);
    currentPage = Math.max(0, Math.min(currentPage, pages - 1));
    const start = currentPage * pageSize;
    visibleRows.slice(start, start + pageSize).forEach((row) => {
      const tr = document.createElement('tr');
      tr.append(createCell(row.id_venda, 'sale-id'));
      tr.append(createCell(row.produto, 'product-cell'));
      const category = document.createElement('td');
      const pill = document.createElement('span');
      pill.className = 'category-pill';
      pill.textContent = row.categoria;
      category.append(pill);
      tr.append(category, createCell(row.cidade), createCell(row.forma_pagamento));
      tr.append(createCell(integer.format(row.quantity), 'numeric'));
      tr.append(createCell(money.format(row.value), 'numeric value-cell'));
      body.append(tr);
    });
    if (!visibleRows.length) {
      const tr = document.createElement('tr');
      const td = createCell('Nenhuma venda encontrada com esses filtros.', 'empty-row');
      td.colSpan = 7;
      tr.append(td);
      body.append(tr);
    }
    $('table-summary').textContent = `${integer.format(visibleRows.length)} ${visibleRows.length === 1 ? 'venda encontrada' : 'vendas encontradas'}`;
    $('page-status').textContent = visibleRows.length ? `${start + 1}–${Math.min(start + pageSize, visibleRows.length)} de ${integer.format(visibleRows.length)} vendas` : '0 vendas';
    $('prev-page').disabled = currentPage <= 0;
    $('next-page').disabled = !pages || currentPage >= pages - 1;
  }

  function update() {
    const from = $('date-from').value;
    const to = $('date-to').value;
    const category = $('category-filter').value;
    const city = $('city-filter').value;
    const query = $('search-input').value.trim().toLocaleLowerCase('pt-BR');
    visibleRows = data.filter((row) =>
      (!from || row.data >= from) && (!to || row.data <= to) &&
      (!category || row.categoria === category) && (!city || row.cidade === city) &&
      (!query || `${row.id_venda} ${row.produto} ${row.categoria} ${row.cidade}`.toLocaleLowerCase('pt-BR').includes(query))
    ).sort((a, b) => b.data.localeCompare(a.data) || b.id_venda.localeCompare(a.id_venda));
    const total = visibleRows.reduce((sum, row) => sum + row.value, 0);
    const units = visibleRows.reduce((sum, row) => sum + row.quantity, 0);
    $('total-value').textContent = money.format(total);
    $('sale-count').textContent = integer.format(visibleRows.length);
    $('units-count').textContent = integer.format(units);
    $('average-value').textContent = money.format(visibleRows.length ? total / visibleRows.length : 0);
    renderMonthly(visibleRows);
    renderBars($('category-chart'), aggregate(visibleRows, 'categoria', (row) => row.value), (value) => money.format(value));
    renderBars($('city-chart'), aggregate(visibleRows, 'cidade', (row) => row.value), (value) => money.format(value));
    renderProducts(visibleRows);
    renderTable();
  }

  if (!data.length) {
    document.querySelector('.main-content').innerHTML = '<p class="load-error">Não foi possível carregar os dados das vendas.</p>';
    return;
  }

  const dates = data.map((row) => row.data).sort();
  $('date-from').value = dates[0];
  $('date-from').min = dates[0];
  $('date-from').max = dates.at(-1);
  $('date-to').value = dates.at(-1);
  $('date-to').min = dates[0];
  $('date-to').max = dates.at(-1);
  $('period-label').textContent = `${fullDate.format(new Date(`${dates[0]}T12:00:00`))} — ${fullDate.format(new Date(`${dates.at(-1)}T12:00:00`))}`;
  setOptions($('category-filter'), data.map((row) => row.categoria));
  setOptions($('city-filter'), data.map((row) => row.cidade));

  ['date-from', 'date-to', 'category-filter', 'city-filter'].forEach((id) => $(id).addEventListener('change', () => { currentPage = 0; update(); }));
  $('search-input').addEventListener('input', () => { currentPage = 0; update(); });
  $('reset-filters').addEventListener('click', () => {
    $('date-from').value = dates[0];
    $('date-to').value = dates.at(-1);
    $('category-filter').value = '';
    $('city-filter').value = '';
    $('search-input').value = '';
    currentPage = 0;
    update();
  });
  $('prev-page').addEventListener('click', () => { currentPage -= 1; renderTable(); });
  $('next-page').addEventListener('click', () => { currentPage += 1; renderTable(); });
  update();
})();
