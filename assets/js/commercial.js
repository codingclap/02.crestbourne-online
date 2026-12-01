(() => {
    'use strict';

    const root = document.getElementById('commercial');
    if (!root) return;

    const INITIAL_BATCH_SIZE = 3; // 3 tiles loaded by default initially
    const BATCH_SIZE = 3;         // 3 tiles loaded per subsequent scroll batch
    const LOAD_DELAY_MS = 800;    // Visible waiting delay (ms) before next batch mounts

    const PROJECTS = [
        { id: 1, tag: 'Commercial', unit: 'Sensational Large Mansion', name: 'Overlooking the City', price: 49285000, type: 'Apartments', area: 'Dubai Creek Harbour', dev: 'Emaar', beds: 4, baths: 3, size: 8335, theme: 'sand', img: 'assets/images/offplan/sensational-large-mansion-overlooking-the-city-2.webp', url: 'https://codingclap.github.io/02.crestbourne-online/contact.html#' },
        { id: 2, tag: 'Commercial', unit: 'Sensational Large Mansion', name: 'Overlooking the City', price: 49285000, type: 'Apartments', area: 'Dubai Creek Harbour', dev: 'Emaar', beds: 4, baths: 3, size: 8335, theme: 'night', img: 'assets/images/offplan/sensational-large-mansion-overlooking-the-city.webp', url: 'https://codingclap.github.io/02.crestbourne-online/contact.html#' },
        { id: 3, tag: 'Commercial', unit: 'DAMAC', name: 'Riverside Views', price: 1365000, type: 'Apartments', area: 'Dubai Creek Harbour', dev: 'Damac', beds: 4, baths: 3, size: 8335, theme: 'dusk', img: 'assets/images/offplan/DAMAC-riverside-views.webp', url: 'https://codingclap.github.io/02.crestbourne-online/contact.html#' },
        { id: 4, tag: 'Commercial', unit: 'Apartment in', name: 'Eltera Views', price: 2265828.00, type: 'Apartments', area: 'Dubai Creek Harbour', dev: 'Eltera', beds: 4, baths: 3, size: 8335, theme: 'interior', img: 'assets/images/offplan/apartment-in-eltera-views.webp', url: 'https://codingclap.github.io/02.crestbourne-online/contact.html#' },
        { id: 5, tag: 'Commercial', unit: 'Studio', name: 'Binghatti Flare', price: 856000, type: 'Apartments', area: 'Business Bay', dev: 'Binghatti', beds: 4, baths: 3, size: 8335, theme: 'night', img: 'assets/images/offplan/studio-binghatti-flare.webp', url: 'https://codingclap.github.io/02.crestbourne-online/contact.html#' },
        { id: 6, tag: 'Commercial', unit: '1 BR', name: 'Binghatti Skyfall', price: 1300000, type: 'Apartments', area: 'Dubai Creek Harbour', dev: 'Binghatti', beds: 4, baths: 3, size: 8335, theme: 'haze', img: 'assets/images/offplan/1br-binghatti-skyfall.webp', url: 'https://codingclap.github.io/02.crestbourne-online/contact.html#' },
        { id: 7, tag: 'Commercial', unit: 'Sensational Large Mansion', name: 'Overlooking the City', price: 49285000, type: 'Apartments', area: 'Dubai Creek Harbour', dev: 'Emaar', beds: 4, baths: 3, size: 8335, theme: 'sand', img: 'assets/images/offplan/sensational-large-mansion-overlooking-the-city-2.webp', url: 'https://codingclap.github.io/02.crestbourne-online/contact.html#' },
        { id: 8, tag: 'Commercial', unit: 'Sensational Large Mansion', name: 'Overlooking the City', price: 49285000, type: 'Apartments', area: 'Dubai Creek Harbour', dev: 'Emaar', beds: 4, baths: 3, size: 8335, theme: 'night', img: 'assets/images/offplan/sensational-large-mansion-overlooking-the-city.webp', url: 'https://codingclap.github.io/02.crestbourne-online/contact.html#' },
        { id: 9, tag: 'Commercial', unit: 'DAMAC', name: 'Riverside Views', price: 1365000, type: 'Apartments', area: 'Dubai Creek Harbour', dev: 'Damac', beds: 4, baths: 3, size: 8335, theme: 'dusk', img: 'assets/images/offplan/DAMAC-riverside-views.webp', url: 'https://codingclap.github.io/02.crestbourne-online/contact.html#' },
        { id: 10, tag: 'Commercial', unit: 'Apartment in', name: 'Eltera Views', price: 2265828.00, type: 'Apartments', area: 'Dubai Creek Harbour', dev: 'Eltera', beds: 4, baths: 3, size: 8335, theme: 'interior', img: 'assets/images/offplan/apartment-in-eltera-views.webp', url: 'https://codingclap.github.io/02.crestbourne-online/contact.html#' },
        { id: 11, tag: 'Commercial', unit: 'Studio', name: 'Binghatti Flare', price: 856000, type: 'Apartments', area: 'Business Bay', dev: 'Binghatti', beds: 4, baths: 3, size: 8335, theme: 'night', img: 'assets/images/offplan/studio-binghatti-flare.webp', url: 'https://codingclap.github.io/02.crestbourne-online/contact.html#' },
        { id: 12, tag: 'Commercial', unit: '1 BR', name: 'Binghatti Skyfall', price: 1300000, type: 'Apartments', area: 'Dubai Creek Harbour', dev: 'Binghatti', beds: 4, baths: 3, size: 8335, theme: 'haze', img: 'assets/images/offplan/1br-binghatti-skyfall.webp', url: 'https://codingclap.github.io/02.crestbourne-online/contact.html#' }
    ];

    const FIELDS = {
        type: {
            placeholder: 'Property Type',
            options: [
                ['', 'All types'],
                ['Apartments', 'Apartments'],
                ['Villas', 'Villas'],
                ['Townhouses', 'Townhouses'],
                ['Penthouses', 'Penthouses']
            ]
        },
        tag: {
            placeholder: 'All Listings',
            options: [
                ['', 'All Listings'],
                ['For Sale', 'For Sale'],
                ['Commercial', 'Commercial']
            ]
        },
        sort: {
            placeholder: 'Newest first',
            options: [
                ['newest', 'Newest first'],
                ['oldest', 'Oldest first'],
                ['price_asc', 'Price: low to high'],
                ['price_desc', 'Price: high to low']
            ]
        }
    };

    const initialState = () => ({
        q: '',
        type: '',
        tag: '',
        sort: 'newest'
    });
    const state = initialState();

    let currentList = [];
    let renderedCount = 0;
    let isLoadingMore = false;
    let loadTimer = null;

    const $ = (s, r = document) => r.querySelector(s);
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const fmt = n => new Intl.NumberFormat('en-US').format(n);

    /* ---------- Accessible Dropdown Component ---------- */
    const registry = {};
    const allDropdowns = [];

    function closeAll(except) {
        allDropdowns.forEach(d => { if (d !== except) d.close(false); });
    }

    function createDropdown(el) {
        const key = el.dataset.key;
        const cfg = FIELDS[key];
        if (!cfg) return null;
        const variant = el.dataset.variant || 'light';
        const uid = `dropdown-${key}-${(registry[key] = registry[key] || []).length}`;

        el.classList.add('dropdown', `dropdown--${variant}`);
        el.innerHTML = `
            <button type="button" class="dropdown__btn" id="${uid}-btn" aria-haspopup="listbox" aria-expanded="false" aria-controls="${uid}-menu">
                <span class="dropdown__label"></span>
                <svg class="ico dropdown__chev" aria-hidden="true"><use href="#i-chev"/></svg>
            </button>
            <ul class="dropdown__menu" id="${uid}-menu" role="listbox" tabindex="-1" aria-labelledby="${uid}-btn" hidden></ul>`;

        const btn = $('.dropdown__btn', el);
        const menu = $('.dropdown__menu', el);
        const label = $('.dropdown__label', el);

        const items = cfg.options.map(([value, text]) => {
            const li = document.createElement('li');
            li.className = 'dropdown__opt';
            li.setAttribute('role', 'option');
            li.tabIndex = -1;
            li.dataset.value = value;
            li.textContent = text;
            menu.appendChild(li);
            return li;
        });

        function render() {
            const val = state[key];
            items.forEach(li => li.setAttribute('aria-selected', String(val === li.dataset.value)));
            const match = cfg.options.find(o => o[0] === val);
            const active = val !== '';
            label.textContent = active && match ? match[1] : cfg.placeholder;
            btn.classList.toggle('has-value', active);
        }

        function open(focusOption) {
            closeAll(inst);
            menu.hidden = false;
            el.classList.add('is-open');
            btn.setAttribute('aria-expanded', 'true');
            if (focusOption) (items.find(i => i.getAttribute('aria-selected') === 'true') || items[0]).focus();
        }

        function close(refocus) {
            menu.hidden = true;
            el.classList.remove('is-open');
            btn.setAttribute('aria-expanded', 'false');
            if (refocus) btn.focus();
        }

        function choose(li) {
            state[key] = li.dataset.value;
            registry[key].forEach(i => i.render());
            close(true);
            apply();
        }

        btn.addEventListener('click', () => (menu.hidden ? open(false) : close(false)));
        btn.addEventListener('keydown', e => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(true); }
        });
        menu.addEventListener('click', e => {
            const li = e.target.closest('.dropdown__opt');
            if (li) choose(li);
        });
        menu.addEventListener('keydown', e => {
            const i = items.indexOf(document.activeElement);
            switch (e.key) {
                case 'ArrowDown': e.preventDefault(); items[Math.min(i + 1, items.length - 1)].focus(); break;
                case 'ArrowUp': e.preventDefault(); items[Math.max(i - 1, 0)].focus(); break;
                case 'Home': e.preventDefault(); items[0].focus(); break;
                case 'End': e.preventDefault(); items[items.length - 1].focus(); break;
                case 'Enter':
                case ' ': e.preventDefault(); if (i > -1) choose(items[i]); break;
                case 'Escape': e.preventDefault(); close(true); break;
                case 'Tab': close(false); break;
            }
        });

        const inst = { el, render, close };
        registry[key].push(inst);
        allDropdowns.push(inst);
        render();
        return inst;
    }

    document.addEventListener('click', e => {
        if (!e.target.closest('.dropdown')) closeAll();
    });

    /* ---------- Filtering & Sorting ---------- */
    function matches(p) {
        if (state.q) {
            const hay = `${p.tag || 'For Sale'} ${p.unit} ${p.name} ${p.dev} ${p.area} ${p.type}`.toLowerCase();
            if (!hay.includes(state.q.toLowerCase().trim())) return false;
        }
        if (state.type && p.type !== state.type) return false;
        if (state.tag && (p.tag || 'For Sale').toLowerCase() !== state.tag.toLowerCase()) return false;
        return true;
    }

    function sortProjects(items) {
        const copy = [...items];
        if (state.sort === 'newest') copy.sort((a, b) => b.id - a.id);
        else if (state.sort === 'oldest') copy.sort((a, b) => a.id - b.id);
        else if (state.sort === 'price_asc') copy.sort((a, b) => a.price - b.price);
        else if (state.sort === 'price_desc') copy.sort((a, b) => b.price - a.price);
        return copy;
    }

    function cardHTML(p, i) {
        const media = p.img
            ? `<img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" draggable="false">`
            : `<div class="card__ph card__ph--${esc(p.theme)}" role="img" aria-label="${esc(p.name)} image placeholder"></div>`;
        const beds = p.beds === 0 ? 'Studio' : p.beds;
        const badge = p.tag || 'For Sale';

        return `
        <article class="card" style="--i:${i}" data-aos="fade-up" data-aos-delay="${i * 100}">
            <div class="card__media">
                ${media}
                <span class="card__tag">${esc(badge)}</span>
            </div>
            <div class="card__body">
                <p class="card__price">AED ${fmt(p.price)}</p>
                <h3 class="card__title"><a href="${esc(p.url)}"><span>${esc(p.unit)}</span><span>${esc(p.name)}</span></a></h3>
                <p class="card__meta"><img src="assets/images/offplan/house-icons.svg" alt="" /><span>${esc(p.type)}</span><i class="card__sep" aria-hidden="true"></i><span>${esc(p.area)}</span></p>
                <ul class="card__stats">
                    <li><img src="assets/images/offplan/sqft-icon.svg" alt="" /><b>${fmt(p.size)} sq ft</b></li>
                    <li><img src="assets/images/offplan/bedroom-icon.svg" alt="" /><span>${beds}</span></li>
                    <li><img src="assets/images/offplan/shower-icons.svg" alt="" /><span>${p.baths}</span></li>
                </ul>
            </div>
        </article>`;
    }

    /* ---------- Infinite Scroll Batch Renderer ---------- */
    const grid = document.getElementById('commercialGrid');
    const empty = document.getElementById('commercialEmpty');
    const countEl = document.getElementById('commercialCount');
    const loaderEl = document.getElementById('commercialLoader');
    const endEl = document.getElementById('commercialEnd');
    const sentinel = document.getElementById('commercialSentinel');

    function updateCounter() {
        if (!countEl) return;
        countEl.textContent = `Showing ${renderedCount} of ${currentList.length} project${currentList.length === 1 ? '' : 's'}`;
    }

    function isNextRowHalfVisible() {
        const lastCard = grid.lastElementChild;
        if (!lastCard) return false;
        const rect = lastCard.getBoundingClientRect();
        const halfTileHeight = (rect.height || 380) * 0.5;
        return rect.bottom <= window.innerHeight - halfTileHeight;
    }

    function isSentinelNearOrAboveFold() {
        if (!sentinel) return isNextRowHalfVisible();
        const rect = sentinel.getBoundingClientRect();
        return rect.top <= window.innerHeight + 250;
    }

    function renderBatch(batchSize) {
        const nextSlice = currentList.slice(renderedCount, renderedCount + batchSize);
        const html = nextSlice.map((p, idx) => cardHTML(p, idx)).join('');

        grid.insertAdjacentHTML('beforeend', html);
        renderedCount += nextSlice.length;
        updateCounter();

        if (window.AOS) window.AOS.refreshHard();
        if (loaderEl) loaderEl.hidden = true;
        isLoadingMore = false;

        if (renderedCount >= currentList.length) {
            if (endEl) endEl.hidden = false;
        } else if (isSentinelNearOrAboveFold()) {
            appendNextBatch(true, BATCH_SIZE);
        }
    }

    function appendNextBatch(withWait = true, batchSize = BATCH_SIZE) {
        if (isLoadingMore || renderedCount >= currentList.length) return;
        isLoadingMore = true;
        if (endEl) endEl.hidden = true;

        if (withWait) {
            if (loaderEl) loaderEl.hidden = false;
            clearTimeout(loadTimer);
            loadTimer = setTimeout(() => renderBatch(batchSize), LOAD_DELAY_MS);
        } else {
            renderBatch(batchSize);
        }
    }

    function apply() {
        if (!grid) return;
        clearTimeout(loadTimer);
        isLoadingMore = false;
        currentList = sortProjects(PROJECTS.filter(matches));
        renderedCount = 0;
        grid.innerHTML = '';

        if (loaderEl) loaderEl.hidden = true;
        if (endEl) endEl.hidden = true;
        if (empty) empty.hidden = currentList.length > 0;

        if (currentList.length === 0) {
            updateCounter();
            return;
        }

        // Load first 3 tiles immediately by default; subsequent batches wait LOAD_DELAY_MS
        appendNextBatch(false, INITIAL_BATCH_SIZE);
    }

    /* ---------- Scroll & Resize Listeners ---------- */
    function checkInfiniteScroll() {
        if (!isLoadingMore && renderedCount < currentList.length && isSentinelNearOrAboveFold()) {
            appendNextBatch(true, BATCH_SIZE);
        }
    }

    if (sentinel && 'IntersectionObserver' in window) {
        const sentinelObserver = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting) {
                checkInfiniteScroll();
            }
        }, { rootMargin: '250px 0px 250px 0px' });

        sentinelObserver.observe(sentinel);
    }

    window.addEventListener('scroll', checkInfiniteScroll, { passive: true });
    window.addEventListener('resize', checkInfiniteScroll, { passive: true });

    /* ---------- Wire Up ---------- */
    root.querySelectorAll('[data-key]').forEach(createDropdown);

    const input = document.getElementById('commercialQ');
    if (input) {
        input.addEventListener('input', () => {
            state.q = input.value;
            apply();
        });
    }

    const form = document.getElementById('commercialForm');
    if (form) {
        form.addEventListener('submit', e => e.preventDefault());
    }

    const resetBtn = document.getElementById('commercialReset');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            Object.assign(state, initialState());
            if (input) input.value = '';
            allDropdowns.forEach(d => { d.render(); d.close(false); });
            apply();
        });
    }

    // Load the first 3 tiles by default on page load
    apply();
})();