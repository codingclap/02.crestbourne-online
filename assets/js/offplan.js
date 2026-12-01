(() => {
    'use strict';

    const root = document.getElementById('offplan');
    if (!root) return;

    const BATCH_SIZE = 3;

    const PROJECTS = [
        { id: 1, tag: 'For Sale', unit: 'Sensational Large Mansion', name: 'Overlooking the City', price: 49285000, type: 'Apartments', area: 'Dubai Creek Harbour', dev: 'Emaar', beds: 4, baths: 3, size: 8335, theme: 'sand', img: 'assets/images/offplan/sensational-large-mansion-overlooking-the-city-2.webp', url: '#' },
        { id: 2, tag: 'Commercial', unit: 'Sensational Large Mansion', name: 'Overlooking the City', price: 49285000, type: 'Apartments', area: 'Dubai Creek Harbour', dev: 'Emaar', beds: 4, baths: 3, size: 8335, theme: 'night', img: 'assets/images/offplan/sensational-large-mansion-overlooking-the-city.webp', url: '#' },
        { id: 3, tag: 'For Sale', unit: 'DAMAC', name: 'Riverside Views', price: 1365000, type: 'Apartments', area: 'Dubai Creek Harbour', dev: 'Damac', beds: 4, baths: 3, size: 8335, theme: 'dusk', img: 'assets/images/offplan/DAMAC-riverside-views.webp', url: '#' },
        { id: 4, tag: 'For Sale', unit: 'Apartment in', name: 'Eltera Views', price: 2265828.00, type: 'Apartments', area: 'Dubai Creek Harbour', dev: 'Eltera', beds: 4, baths: 3, size: 8335, theme: 'interior', img: 'assets/images/offplan/apartment-in-eltera-views.webp', url: '#' },
        { id: 5, tag: 'For Sale', unit: 'Studio', name: 'Binghatti Flare', price: 856000, type: 'Apartments', area: 'Business Bay', dev: 'Binghatti', beds: 4, baths: 3, size: 8335, theme: 'night', img: 'assets/images/offplan/studio-binghatti-flare.webp', url: '#' },
        { id: 6, tag: 'For Sale', unit: '1 BR', name: 'Binghatti Skyfall', price: 1300000, type: 'Apartments', area: 'Dubai Creek Harbour', dev: 'Binghatti', beds: 4, baths: 3, size: 8335, theme: 'haze', img: 'assets/images/offplan/1br-binghatti-skyfall.webp', url: '#' },
        { id: 7, tag: 'For Sale', unit: 'Sensational Large Mansion', name: 'Overlooking the City', price: 49285000, type: 'Apartments', area: 'Dubai Creek Harbour', dev: 'Emaar', beds: 4, baths: 3, size: 8335, theme: 'sand', img: 'assets/images/offplan/sensational-large-mansion-overlooking-the-city-2.webp', url: '#' },
        { id: 8, tag: 'Commercial', unit: 'Sensational Large Mansion', name: 'Overlooking the City', price: 49285000, type: 'Apartments', area: 'Dubai Creek Harbour', dev: 'Emaar', beds: 4, baths: 3, size: 8335, theme: 'night', img: 'assets/images/offplan/sensational-large-mansion-overlooking-the-city.webp', url: '#' },
        { id: 9, tag: 'For Sale', unit: 'DAMAC', name: 'Riverside Views', price: 1365000, type: 'Apartments', area: 'Dubai Creek Harbour', dev: 'Damac', beds: 4, baths: 3, size: 8335, theme: 'dusk', img: 'assets/images/offplan/DAMAC-riverside-views.webp', url: '#' },
        { id: 10, tag: 'For Sale', unit: 'Apartment in', name: 'Eltera Views', price: 2265828.00, type: 'Apartments', area: 'Dubai Creek Harbour', dev: 'Eltera', beds: 4, baths: 3, size: 8335, theme: 'interior', img: 'assets/images/offplan/apartment-in-eltera-views.webp', url: '#' },
        { id: 11, tag: 'For Sale', unit: 'Studio', name: 'Binghatti Flare', price: 856000, type: 'Apartments', area: 'Business Bay', dev: 'Binghatti', beds: 4, baths: 3, size: 8335, theme: 'night', img: 'assets/images/offplan/studio-binghatti-flare.webp', url: '#' },
        { id: 12, tag: 'For Sale', unit: '1 BR', name: 'Binghatti Skyfall', price: 1300000, type: 'Apartments', area: 'Dubai Creek Harbour', dev: 'Binghatti', beds: 4, baths: 3, size: 8335, theme: 'haze', img: 'assets/images/offplan/1br-binghatti-skyfall.webp', url: '#' },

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
            placeholder: 'Price: low to high',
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
        const variant = el.dataset.variant || 'light';
        const uid = `dd-${key}-${(registry[key] = registry[key] || []).length}`;

        el.classList.add('dd', `dd--${variant}`);
        el.innerHTML = `
            <button type="button" class="dd__btn" id="${uid}-btn" aria-haspopup="listbox" aria-expanded="false" aria-controls="${uid}-menu">
                <span class="dd__label"></span>
                <svg class="ico dd__chev" aria-hidden="true"><use href="#i-chev"/></svg>
            </button>
            <ul class="dd__menu" id="${uid}-menu" role="listbox" tabindex="-1" aria-labelledby="${uid}-btn" hidden></ul>`;

        const btn = $('.dd__btn', el);
        const menu = $('.dd__menu', el);
        const label = $('.dd__label', el);

        const items = cfg.options.map(([value, text]) => {
            const li = document.createElement('li');
            li.className = 'dd__opt';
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
            const li = e.target.closest('.dd__opt');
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
        if (!e.target.closest('.dd')) closeAll();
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
        <article class="card" style="--i:${i}" data-aos="fade-up" data-aos-delay="${i * 50}"  >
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

    /* ---------- Infinite Scroll Batch Renderer (6 items per batch) ---------- */
    const grid = document.getElementById('offplanGrid');
    const empty = document.getElementById('offplanEmpty');
    const countEl = document.getElementById('offplanCount');
    const loaderEl = document.getElementById('offplanLoader');
    const sentinel = document.getElementById('offplanSentinel');

    function updateCounter() {
        if (!countEl) return;
        countEl.textContent = `Showing ${renderedCount} of ${currentList.length} project${currentList.length === 1 ? '' : 's'}`;
    }

    function appendNextBatch() {
        if (isLoadingMore || renderedCount >= currentList.length) return;
        isLoadingMore = true;
        if (loaderEl) loaderEl.hidden = false;

        const nextSlice = currentList.slice(renderedCount, renderedCount + BATCH_SIZE);
        const html = nextSlice.map((p, idx) => cardHTML(p, idx)).join('');

        grid.insertAdjacentHTML('beforeend', html);
        renderedCount += nextSlice.length;
        updateCounter();

        if (window.AOS) window.AOS.refreshHard();
        if (loaderEl) loaderEl.hidden = true;
        isLoadingMore = false;
    }

    function apply() {
        currentList = sortProjects(PROJECTS.filter(matches));
        renderedCount = 0;
        grid.innerHTML = '';

        empty.hidden = currentList.length > 0;
        if (currentList.length === 0) {
            updateCounter();
            return;
        }

        appendNextBatch();
    }

    /* ---------- IntersectionObserver for Infinite Scroll ---------- */
    if (sentinel && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && renderedCount < currentList.length) {
                appendNextBatch();
            }
        }, { rootMargin: '300px' });

        observer.observe(sentinel);
    }

    /* ---------- Wire Up ---------- */
    root.querySelectorAll('[data-key]').forEach(createDropdown);

    const input = document.getElementById('offplanQ');
    input.addEventListener('input', () => {
        state.q = input.value;
        apply();
    });

    document.getElementById('offplanForm').addEventListener('submit', e => e.preventDefault());

    document.getElementById('offplanReset').addEventListener('click', () => {
        Object.assign(state, initialState());
        input.value = '';
        allDropdowns.forEach(d => { d.render(); d.close(false); });
        apply();
    });

    apply();
})();