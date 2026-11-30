(() => {
  const root = document.getElementById('dentmark-preview');
  const view = root.querySelector('[data-view]');
  const input = root.querySelector('.dm-search input');
  const live = root.querySelector('[data-live]');
  const categories = [
    { id: 'composites', name: 'Композити', icon: 'syringe' },
    { id: 'adhesives', name: 'Адгезиви', icon: 'droplet' },
    { id: 'polishing', name: 'Шліфування й полірування', icon: 'disc-3' },
    { id: 'impression', name: 'Відбиткові матеріали', icon: 'package' },
  ];
  const suppliers = {
    line: { name: 'ДентЛайн Демо', city: 'Київ', delivery: 'Нова пошта · 1–2 дні', fee: 85 },
    supply: { name: 'СтомаПостач Демо', city: 'Львів', delivery: 'Нова пошта · 2–3 дні', fee: null },
    stock: { name: 'КлінікСклад Демо', city: 'Дніпро', delivery: 'Нова пошта · 1–3 дні', fee: 110 },
  };
  const products = [
    { id: 'filtek', name: '3M Filtek Supreme XTE', brand: '3M', manufacturer: 'Solventum', category: 'composites', photo: 0,
      description: 'Універсальний реставраційний композит. Оберіть відтінок, щоб порівняти однакові фасування.',
      variants: [
        { id: 'a2', label: 'A2 · 4 г', sku: 'FSX-A2-4', gtin: '4820000000015', offers: [
          { id: 'filtek-a2-line', seller: 'line', price: 1790, min: 1 },
          { id: 'filtek-a2-supply', seller: 'supply', price: 1860, min: 1 },
          { id: 'filtek-a2-stock', seller: 'stock', price: 1915, min: 2, stale: true },
        ] },
        { id: 'a1', label: 'A1 · 4 г', sku: 'FSX-A1-4', offers: [{ id: 'filtek-a1-line', seller: 'line', price: 1840, min: 1 }] },
        { id: 'a3', label: 'A3 · 4 г', sku: 'FSX-A3-4', offers: [{ id: 'filtek-a3-supply', seller: 'supply', price: 1810, min: 1 }] },
      ] },
    { id: 'bond', name: 'GC G-Premio Bond', brand: 'GC', manufacturer: 'GC Corporation', category: 'adhesives', photo: 1,
      description: 'Універсальний адгезив. Флакон 5 мл.',
      variants: [{ id: 'bottle', label: 'Флакон · 5 мл', sku: 'GCB-5', offers: [
        { id: 'bond-supply', seller: 'supply', price: 2480, min: 1 },
        { id: 'bond-stock', seller: 'stock', price: 2630, min: 1 },
      ] }] },
    { id: 'sof-lex', name: '3M Sof-Lex', brand: '3M', manufacturer: 'Solventum', category: 'polishing', photo: 2,
      description: 'Диски для шліфування й полірування. Набір 40 шт.',
      variants: [{ id: 'set', label: 'Набір · 40 шт.', sku: 'SLX-40', offers: [
        { id: 'sof-lex-line', seller: 'line', price: 890, min: 1 },
        { id: 'sof-lex-stock', seller: 'stock', price: 945, min: 1, stale: true },
      ] }] },
    { id: 'elite', name: 'Zhermack Elite HD+', brand: 'Zhermack', manufacturer: 'Zhermack', category: 'impression', photo: 3,
      description: 'Силіконовий відбитковий матеріал у картриджах.',
      variants: [{ id: 'pack', label: 'Картриджі · 2 × 50 мл', sku: 'EHD-2X50', offers: [
        { id: 'elite-line', seller: 'line', price: 1270, min: 1 },
        { id: 'elite-supply', seller: 'supply', price: 1340, min: 1 },
      ] }] },
  ];
  const offerIndex = new Map(products.flatMap(product => product.variants.flatMap(variant =>
    variant.offers.map(offer => [offer.id, { offer, product, variant }]),
  )));
  const currency = new Intl.NumberFormat('uk-UA', { style: 'currency', currency: 'UAH', maximumFractionDigits: 0 });
  const money = amount => currency.format(amount);
  const lookup = id => products.find(product => product.id === id);
  const categoryName = id => categories.find(category => category.id === id).name;
  const clean = value => value.toLocaleLowerCase('uk-UA').replaceAll('’', "'").trim();
  const icon = name => `<svg aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><use href="#icon-${name}"></use></svg>`;
  const arrow = icon('arrow-right');
  const back = icon('arrow-left');
  const newState = () => ({ screen: 'home', category: 'all', query: '', sort: 'featured', product: 'filtek', variant: 'a2', cart: {} });
  let state = newState();
  let receipt = null;

  function action(text, type, style = 'dm-link', id = '', decoration = '') {
    return `<button type="button" class="${style}" data-action="${type}" data-id="${id}">${text}${decoration}</button>`;
  }

  function selectedVariant(product) {
    const terms = clean(state.query).split(/\s+/).filter(Boolean);
    return product.variants.find(variant => terms.some(term => term === clean(variant.sku) || term === variant.gtin || (term.length >= 2 && clean(variant.label).split(' ')[0] === term))) ?? product.variants[0];
  }

  function productCards(items) {
    return `<div class="dm-grid">${items.map(product => {
      const variant = selectedVariant(product);
      const lowest = Math.min(...variant.offers.map(offer => offer.price));
      const productLink = 'data-action="product" data-id="' + product.id + '"';
      return `<article class="dm-product">
        <button type="button" class="dm-photo dm-photo-${product.photo}" ${productLink} aria-label="${product.name}"></button>
        <div class="dm-product-info">
          <p class="dm-meta">${categoryName(product.category)}</p>
          <h3><button type="button" ${productLink}>${product.name}</button></h3>
          <p class="dm-meta">${variant.label}</p>
          <p>від <strong class="dm-money">${money(lowest)}</strong></p>
          ${action(variant.offers.length === 1 ? 'Пропозиція' : `Пропозиції (${variant.offers.length})`, 'product', 'dm-link', product.id, arrow)}
        </div>
      </article>`;
    }).join('')}</div>`;
  }

  function home() {
    return `<section class="dm-hero">
      <div class="dm-hero-copy">
        <h1>Усе для стоматології <span>в одному місці</span></h1>
        <p>Знаходьте матеріали, порівнюйте ціни постачальників і збирайте замовлення в одному кошику.</p>
        ${action('Перейти до каталогу', 'catalog', 'dm-primary', '', arrow)}
      </div>
      <div class="dm-hero-image" role="img" aria-label="Ілюстрація стоматологічних матеріалів"></div>
    </section>
    <section class="dm-section" aria-labelledby="dm-categories">
      <div class="dm-section-heading"><h2 id="dm-categories">Категорії</h2></div>
      <div class="dm-grid">${categories.map(category => action(`<span class="dm-category-icon">${icon(category.icon)}</span><span>${category.name}</span>`, 'category', 'dm-category', category.id)).join('')}</div>
    </section>
    <section class="dm-section" aria-labelledby="dm-materials">
      <div class="dm-section-heading"><h2 id="dm-materials">Матеріали</h2>${action('Усі товари', 'catalog', 'dm-link', '', arrow)}</div>
      ${productCards(products)}
    </section>`;
  }

  function catalog() {
    const terms = clean(state.query).split(/\s+/).filter(Boolean);
    const items = products.filter(product => {
      const text = clean([product.name, product.brand, product.manufacturer, categoryName(product.category),
        ...product.variants.flatMap(variant => [variant.label, variant.sku, variant.gtin])].filter(Boolean).join(' '));
      return (state.category === 'all' || state.category === product.category) && terms.every(term => text.includes(term));
    });
    if (state.sort !== 'featured') {
      const lowest = product => Math.min(...selectedVariant(product).offers.map(offer => offer.price));
      const direction = state.sort === 'low' ? 1 : -1;
      items.sort((a, b) => direction * (lowest(a) - lowest(b)));
    }
    return `<section class="dm-section">
      <h1 class="dm-title">${terms.length ? 'Результати пошуку' : 'Каталог матеріалів'}</h1>
      <div class="dm-filter"><div class="dm-chips" role="group" aria-label="Фільтр за категорією">
        ${[{ id: 'all', name: 'Усі' }, ...categories].map(category => `<button type="button" class="dm-chip" data-action="filter" data-id="${category.id}" aria-pressed="${state.category === category.id}">${category.name}</button>`).join('')}
      </div></div>
      <div class="dm-filter"><p class="dm-muted">Знайдено товарів: ${items.length}</p>
        <label class="dm-field">Сортування
          <select data-sort>
            <option value="featured" ${state.sort === 'featured' ? 'selected' : ''}>За відповідністю</option>
            <option value="low" ${state.sort === 'low' ? 'selected' : ''}>Спочатку дешевші</option>
            <option value="high" ${state.sort === 'high' ? 'selected' : ''}>Спочатку дорожчі</option>
          </select>
        </label>
      </div>
      ${items.length ? productCards(items) : `<div class="dm-box"><p>За цим запитом нічого не знайдено.</p>${action('Очистити пошук', 'catalog', 'dm-secondary')}</div>`}
    </section>`;
  }

  function productPage() {
    const product = lookup(state.product);
    const variant = product.variants.find(candidate => candidate.id === state.variant);
    const offers = [...variant.offers].sort((a, b) => a.price - b.price);
    return `<section class="dm-section">
      ${action(back + ' До каталогу', 'back-catalog', 'dm-link dm-crumb')}
      <div class="dm-detail">
        <div class="dm-photo dm-photo-${product.photo}" role="img" aria-label="Ілюстрація матеріалу"></div>
        <div class="dm-section">
          <p class="dm-meta">${categoryName(product.category)} · ${product.brand}</p>
          <h1 class="dm-title">${product.name}</h1>
          <p class="dm-muted">${product.description}</p>
          <div class="dm-section">
            <p class="dm-meta">Варіант і фасування</p>
            <div class="dm-chips" role="group" aria-label="Вибір варіанта">
              ${product.variants.map(option => `<button type="button" class="dm-chip" aria-pressed="${option.id === variant.id}" data-action="variant" data-id="${option.id}">${option.label}</button>`).join('')}
            </div>
            <p class="dm-meta">Артикул: ${variant.sku}</p>
          </div>
        </div>
      </div>
    </section>
    <section class="dm-section" aria-labelledby="dm-offers">
      <div class="dm-section-heading"><h2 id="dm-offers">Пропозиції постачальників</h2><p class="dm-meta">${variant.label}</p></div>
      <div class="dm-compare" role="table" aria-labelledby="dm-offers">
        <div class="dm-offer dm-offer-head" role="row">
          <span role="columnheader">Постачальник</span><span role="columnheader">Ціна за упаковку</span><span role="columnheader">Доставка</span><span class="dm-sr" role="columnheader">Дія</span>
        </div>
        ${offers.map(offer => {
          const supplier = suppliers[offer.seller];
          return `<div class="dm-offer" role="row">
            <div role="cell"><strong>${supplier.name}</strong><span class="dm-meta">${supplier.city}</span><span class="dm-meta ${offer.stale ? 'dm-stale' : ''}">${offer.stale ? 'Застарілі дані · 10.11.2026' : 'Оновлено 28.11.2026'}</span></div>
            <div role="cell"><strong class="dm-money">${money(offer.price)}</strong><span class="dm-meta">з ПДВ · мін. ${offer.min}</span></div>
            <div role="cell"><span class="dm-stock">Є в наявності</span><span class="dm-meta">${supplier.delivery}</span></div>
            <div role="cell"><button type="button" class="dm-light" data-action="add" data-id="${offer.id}" aria-label="До кошика — ${supplier.name}">${icon('plus')} <span data-add-label>До кошика</span></button></div>
          </div>`;
        }).join('')}
      </div>
      <p class="dm-meta">Ціну й наявність підтверджує постачальник після отримання заявки.</p>
    </section>`;
  }

  function groups() {
    const result = new Map();
    for (const [id, quantity] of Object.entries(state.cart)) {
      const entry = offerIndex.get(id);
      const seller = entry.offer.seller;
      if (!result.has(seller)) result.set(seller, { seller, supplier: suppliers[seller], lines: [], subtotal: 0 });
      const group = result.get(seller);
      group.lines.push({ ...entry, quantity });
      group.subtotal += entry.offer.price * quantity;
    }
    return [...result.values()];
  }

  function cartSummary(items, isCheckout = false) {
    const productTotal = items.reduce((total, item) => total + item.subtotal, 0);
    const knownFee = items.reduce((total, item) => total + (item.supplier.fee ?? 0), 0);
    const unknownFee = items.some(item => item.supplier.fee === null);
    return `<aside class="dm-box dm-summary" aria-label="Підсумок">
      <h2>Підсумок</h2>
      <p class="dm-summary-line"><span>Товари</span><span class="dm-money">${money(productTotal)}</span></p>
      <p class="dm-summary-line"><span>Відома вартість доставки</span><span class="dm-money">${money(knownFee)}</span></p>
      <p class="dm-summary-line"><strong>${unknownFee ? 'Попередня сума' : 'Разом'}</strong><span class="dm-money">${money(productTotal + knownFee)}</span></p>
      ${unknownFee ? '<p class="dm-meta">Один або кілька постачальників уточнять вартість доставки.</p>' : ''}
      ${isCheckout
        ? '<p class="dm-meta">Постачальники підтверджують заявки й виставляють рахунки окремо.</p><button type="submit" class="dm-primary">Створити демо-заявки</button>'
        : action('Перейти до оформлення', 'checkout', 'dm-primary', '', arrow)}
    </aside>`;
  }

  function cart() {
    const items = groups();
    return `<section class="dm-section"><h1 class="dm-title">Кошик</h1>
      ${items.length ? `<div class="dm-cart-layout">
        <div class="dm-stack">${items.map(group => `<section class="dm-box">
          <div class="dm-section-heading"><h2>${group.supplier.name}</h2><strong class="dm-money">${money(group.subtotal)}</strong></div>
          <p class="dm-meta">${group.supplier.delivery} · ${group.supplier.fee === null ? 'Вартість уточнить постачальник' : money(group.supplier.fee)}</p>
          ${group.lines.map(({ offer, product, variant, quantity }) => `<div class="dm-line">
            <div><strong>${product.name}</strong><p class="dm-meta">${variant.label} · ${money(offer.price)} за уп.</p></div>
            <div class="dm-quantity">
              <button type="button" aria-label="Зменшити кількість: ${product.name}" data-action="minus" data-id="${offer.id}" ${quantity === offer.min ? 'disabled' : ''}>−</button>
              <span aria-label="Кількість">${quantity}</span>
              <button type="button" aria-label="Збільшити кількість: ${product.name}" data-action="plus" data-id="${offer.id}" ${quantity === 99 ? 'disabled' : ''}>+</button>
              <button type="button" aria-label="Видалити: ${product.name}" data-action="remove" data-id="${offer.id}">${icon('trash-2')}</button>
            </div>
          </div>`).join('')}
        </section>`).join('')}</div>${cartSummary(items)}
      </div>` : `<div class="dm-box"><p>Ще немає товарів у кошику.</p>${action('До каталогу', 'catalog', 'dm-primary', '', arrow)}</div>`}
    </section>`;
  }

  function checkout() {
    const items = groups();
    return `<section class="dm-section">
      ${action(back + ' До кошика', 'cart', 'dm-link dm-crumb')}
      <h1 class="dm-title">Оформлення заявки</h1>
      <form class="dm-cart-layout" data-checkout>
        <div class="dm-stack">
          <section class="dm-box"><h2>Контакт і доставка</h2><p class="dm-meta">Поля заповнено прикладом для демонстрації.</p>
            <label class="dm-field">Клініка <input required maxlength="100" value="Стоматологія «Приклад»"></label>
            <label class="dm-field">Робоча електронна пошта <input type="email" required maxlength="100" value="demo@example.com"></label>
            <label class="dm-field">Місто та відділення <input required maxlength="120" value="Київ, Нова пошта №12"></label>
          </section>
          <section class="dm-box"><h2>Окремі заявки постачальникам</h2>
            ${items.map(group => `<div class="dm-line"><div><strong>${group.supplier.name}</strong><p class="dm-meta">${group.supplier.delivery}</p></div><strong class="dm-money">${money(group.subtotal)}</strong></div>`).join('')}
          </section>
        </div>
        ${cartSummary(items, true)}
      </form>
    </section>`;
  }

  function completed() {
    return `<section class="dm-section">
      <h1 class="dm-title">Демо-заявки створено</h1>
      <p class="dm-muted">Так клініка побачить окремі заявки. У макеті заявки нікому не надсилаються.</p>
      <div class="dm-stack">${receipt.map((group, index) => `<article class="dm-box">
        <div class="dm-section-heading"><h2>${group.supplier.name}</h2><span class="dm-money">${money(group.subtotal)}</span></div>
        <p class="dm-meta">DEMO-00${index + 1} · Очікує підтвердження постачальника</p>
      </article>`).join('')}</div>
      ${action('До каталогу', 'catalog', 'dm-secondary', '', arrow)}
    </section>`;
  }

  function updateCount() {
    root.querySelector('[data-cart-count]').textContent = Object.values(state.cart).reduce((sum, qty) => sum + qty, 0);
  }

  function render() {
    const screens = { home, catalog, product: productPage, cart, checkout, completed };
    view.innerHTML = screens[state.screen]();
    const activeNav = state.screen === 'home' ? 'home' : ['catalog', 'product'].includes(state.screen) ? 'catalog' : '';
    for (const button of root.querySelectorAll('.dm-nav button')) {
      if (button.dataset.action === activeNav) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
    updateCount();
  }

  function refresh(message = '', focus = null) {
    render();
    if (focus) root.querySelector(`[data-action="${focus.action}"][data-id="${focus.id}"]:not([disabled])`)?.focus({ preventScroll: true });
    live.textContent = message;
  }

  function navigate(screen) {
    state.screen = screen;
    refresh();
    live.textContent = Array.from(view.querySelectorAll('h1')).find(heading => heading.getClientRects().length)?.textContent ?? '';
    root.scrollIntoView({ block: 'start' });
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const { action: type, id } = button.dataset;
    if (type === 'home' || type === 'catalog' || type === 'category') {
      state.query = '';
      state.category = type === 'category' ? id : 'all';
      state.sort = 'featured';
      input.value = '';
      navigate(type === 'home' ? 'home' : 'catalog');
    } else if (type === 'product') {
      state.product = id;
      state.variant = selectedVariant(lookup(id)).id;
      navigate('product');
    } else if (type === 'variant') {
      state.variant = id;
      refresh('Пропозиції для вибраного варіанта оновлено', { action: type, id });
    } else if (type === 'filter') {
      state.category = id;
      refresh('Результати оновлено', { action: type, id });
    } else if (type === 'back-catalog') {
      navigate('catalog');
    } else if (type === 'cart' || type === 'checkout') {
      navigate(type);
    } else if (type === 'add' || type === 'plus' || type === 'minus' || type === 'remove') {
      const { offer, product } = offerIndex.get(id);
      if (type === 'remove') delete state.cart[id];
      else if (type === 'minus') state.cart[id] = Math.max(offer.min, state.cart[id] - 1);
      else state.cart[id] = Math.min(99, (state.cart[id] ?? offer.min - 1) + 1);
      if (type === 'add') {
        updateCount();
        button.querySelector('[data-add-label]').textContent = 'Додано · ' + state.cart[id];
        live.textContent = product.name + ' додано до кошика. Кількість: ' + state.cart[id];
      } else {
        refresh(type === 'remove' ? 'Товар видалено' : 'Кількість оновлено', { action: type, id });
      }
    }
  });

  root.addEventListener('submit', event => {
    event.preventDefault();
    if (event.target.matches('.dm-search')) {
      state.query = input.value.trim();
      state.category = 'all';
      navigate('catalog');
    } else if (event.target.matches('[data-checkout]')) {
      receipt = groups();
      state.cart = {};
      navigate('completed');
    }
  });

  root.addEventListener('change', event => {
    if (event.target.matches('[data-sort]')) {
      state.sort = event.target.value;
      refresh('Сортування оновлено');
      root.querySelector('[data-sort]').focus({ preventScroll: true });
    }
  });

  render();
})();
