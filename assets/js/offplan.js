(() => {
    'use strict';

    const root = document.getElementById('offplan');
    if (!root) return;

    const DATA_URL = root.dataset.source || 'assets/data/offplan.json';
    const INITIAL_BATCH_SIZE = 3; // 3 rows of 3 tiles on initial load
    const BATCH_SIZE = 3;         // 3 rows per scroll batch (45 batches max for 400 items)
    const LOAD_DELAY_MS = 300;    // Snappy transition without sluggish 800ms stalls
    const SEARCH_DEBOUNCE_MS = 200;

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
                ['Offplan', 'Offplan'],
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

    const $ = (s, r = document) => r.querySelector(s);
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const fmt = n => new Intl.NumberFormat('en-US').format(Number(n) || 0);

    // Hydrate initial filter state from URL query params (shareable links)
    const params = new URLSearchParams(window.location.search);
    const initialState = () => ({
        q: params.get('q') || '',
        type: params.get('type') || '',
        tag: params.get('tag') || '',
        sort: params.get('sort') || 'newest'
    });
    const state = initialState();

    let allProjects = [];
    let currentList = [];
    let renderedCount = 0;
    let isLoadingMore = false;
    let loadTimer = null;
    let searchTimer = null;

    /* ---------- Pre-index 400+ Records for Fast Filtering ---------- */
    function normalizeProjects(rawList) {
        return rawList.map((p, index) => {
            const tag = p.tag || 'For Sale';
            return {
                ...p,
                id: Number(p.id) || index + 1,
                price: Number(p.price) || 0,
                tag,
                // Pre-computed search string avoids string concatenation during typing
                _haystack: `${tag} ${p.unit || ''} ${p.name || ''} ${p.dev || ''} ${p.area || ''} ${p.type || ''}`.toLowerCase()
            };
        });
    }

    function syncURL() {
        const url = new URL(window.location.href);
        ['q', 'type', 'tag'].forEach(k => {
            if (state[k]) url.searchParams.set(k, state[k]);
            else url.searchParams.delete(k);
        });
        if (state.sort && state.sort !== 'newest') url.searchParams.set('sort', state.sort);
        else url.searchParams.delete('sort');
        window.history.replaceState(null, '', url);
    }

    /* ---------- Accessible Dropdown Component ---------- */
    const registry = {};
    const allDropdowns = [];

    function closeAll(except) {
        allDropdowns.forEach(d => { if (d !== except) d.close(false); });
    }

    function createDropdown(el) {
        const key = el.dataset.key;
        const cfg = FIELDS[key];
        if (!cfg) return;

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
    function filterAndSort() {
        const query = state.q.toLowerCase().trim();
        const typeFilter = state.type;
        const tagFilter = state.tag.toLowerCase();

        const filtered = allProjects.filter(p => {
            if (query && !p._haystack.includes(query)) return false;
            if (typeFilter && p.type !== typeFilter) return false;
            if (tagFilter && p.tag.toLowerCase() !== tagFilter) return false;
            return true;
        });

        if (state.sort === 'newest') filtered.sort((a, b) => b.id - a.id);
        else if (state.sort === 'oldest') filtered.sort((a, b) => a.id - b.id);
        else if (state.sort === 'price_asc') filtered.sort((a, b) => a.price - b.price);
        else if (state.sort === 'price_desc') filtered.sort((a, b) => b.price - a.price);

        return filtered;
    }

    /* ---------- Card Template (With Image Slider Support) ---------- */
    function cardHTML(p, i) {
        const imgs = Array.isArray(p.images) && p.images.length
            ? p.images
            : (p.img ? [p.img] : []);

        let media;
        if (imgs.length > 1) {
            const slides = imgs.map((src, idx) => `
                <div class="card__slide">
                    <img src="${esc(src)}" alt="${esc(p.unit || p.name)} view ${idx + 1}" loading="lazy" decoding="async" draggable="false">
                </div>`).join('');
            const dots = imgs.map((_, idx) => `
                <button type="button" class="card__dot${idx === 0 ? ' is-active' : ''}" data-slide-to="${idx}" aria-label="Slide ${idx + 1}"></button>`).join('');

            media = `
                <div class="card__slider" data-index="0" data-total="${imgs.length}">
                    <div class="card__track">${slides}</div>
                    <button type="button" class="card__nav card__nav--prev" data-slide-dir="-1" aria-label="Previous image">
                        <svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>
                    </button>
                    <button type="button" class="card__nav card__nav--next" data-slide-dir="1" aria-label="Next image">
                        <svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>
                    </button>
                    <div class="card__dots">${dots}</div>
                </div>`;
        } else if (imgs.length === 1) {
            media = `<img src="${esc(imgs[0])}" alt="${esc(p.name)}" loading="lazy" decoding="async" draggable="false">`;
        } else {
            media = `<div class="card__ph card__ph--${esc(p.theme)}" role="img" aria-label="${esc(p.name)} image placeholder"></div>`;
        }

        const beds = p.beds === 0 ? 'Studio' : p.beds;

        return `
        <article class="card" data-id="${p.id}" style="--i:${i}" data-aos="fade-up" data-aos-delay="${(i % 3) * 80}">
            <div class="card__media">
                ${media}
                <span class="card__tag">${esc(p.tag)}</span>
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
    const grid = document.getElementById('offplanGrid');
    const empty = document.getElementById('offplanEmpty');
    const countEl = document.getElementById('offplanCount');
    const loaderEl = document.getElementById('offplanLoader');
    const endEl = document.getElementById('offplanEnd');
    const sentinel = document.getElementById('offplanSentinel');

    function updateCounter() {
        if (!countEl) return;
        countEl.textContent = `Showing ${renderedCount} of ${currentList.length} project${currentList.length === 1 ? '' : 's'}`;
    }

    function isSentinelNearOrAboveFold() {
        if (!sentinel) return false;
        const rect = sentinel.getBoundingClientRect();
        return rect.top <= window.innerHeight + 350;
    }

    function renderBatch(batchSize) {
        const nextSlice = currentList.slice(renderedCount, renderedCount + batchSize);
        const html = nextSlice.map((p, idx) => cardHTML(p, idx)).join('');

        grid.insertAdjacentHTML('beforeend', html);
        renderedCount += nextSlice.length;
        updateCounter();

        if (window.AOS) window.AOS.refresh();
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
        clearTimeout(loadTimer);
        isLoadingMore = false;
        syncURL();
        currentList = filterAndSort();
        renderedCount = 0;
        grid.innerHTML = '';

        if (loaderEl) loaderEl.hidden = true;
        if (endEl) endEl.hidden = true;
        if (empty) empty.hidden = currentList.length > 0;

        if (currentList.length === 0) {
            updateCounter();
            return;
        }

        appendNextBatch(false, INITIAL_BATCH_SIZE);
    }

    /* ---------- Tile Slider & Inquiry Modal Logic ---------- */
    const modal = document.getElementById('offplanModal');
    const leadForm = document.getElementById('offplanLeadForm');
    const leadStatus = document.getElementById('leadFormStatus');

    function goToSlide(slider, nextIdx) {
        const total = Number(slider.dataset.total) || 1;
        const target = (nextIdx + total) % total;
        slider.dataset.index = String(target);
        const track = slider.querySelector('.card__track');
        if (track) track.style.transform = `translateX(-${target * 100}%)`;
        slider.querySelectorAll('.card__dot').forEach((d, idx) => {
            d.classList.toggle('is-active', idx === target);
        });
    }

    function openPropertyModal(prop) {
        if (!modal || !prop) return;
        const fullTitle = [prop.unit, prop.name].filter(Boolean).join(' — ');
        const firstImg = (Array.isArray(prop.images) && prop.images[0]) || prop.img || '';

        const modalImg = document.getElementById('modalPropImg');
        if (modalImg) {
            modalImg.src = firstImg;
            modalImg.alt = fullTitle;
        }
        const modalTag = document.getElementById('modalPropTag');
        if (modalTag) modalTag.textContent = prop.tag || 'Offplan';

        const modalTitle = document.getElementById('offplanModalTitle');
        if (modalTitle) modalTitle.textContent = fullTitle;

        const modalMeta = document.getElementById('modalPropMeta');
        if (modalMeta) modalMeta.textContent = `${prop.type} · ${prop.area}`;

        const modalPrice = document.getElementById('modalPropPrice');
        if (modalPrice) modalPrice.textContent = `AED ${fmt(prop.price)}`;

        const leadId = document.getElementById('leadPropId');
        if (leadId) leadId.value = prop.id;

        const leadName = document.getElementById('leadPropName');
        if (leadName) leadName.value = fullTitle;

        const leadPrice = document.getElementById('leadPropPrice');
        if (leadPrice) leadPrice.value = prop.price;

        const leadMsg = document.getElementById('leadMsg');
        if (leadMsg) leadMsg.value = `Hi, I'm interested in ${fullTitle} (${prop.area}) listed at AED ${fmt(prop.price)}.`;

        if (leadStatus) leadStatus.textContent = '';
        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        document.getElementById('leadName')?.focus();
    }

    function closePropertyModal() {
        if (!modal || modal.hidden) return;
        modal.hidden = true;
        document.body.style.overflow = '';
    }

    grid?.addEventListener('click', e => {
        // 1. Handle Slider Arrows
        const navBtn = e.target.closest('[data-slide-dir]');
        if (navBtn) {
            e.preventDefault();
            e.stopPropagation();
            const slider = navBtn.closest('.card__slider');
            if (slider) goToSlide(slider, Number(slider.dataset.index) + Number(navBtn.dataset.slideDir));
            return;
        }

        // 2. Handle Slider Dots
        const dotBtn = e.target.closest('[data-slide-to]');
        if (dotBtn) {
            e.preventDefault();
            e.stopPropagation();
            const slider = dotBtn.closest('.card__slider');
            if (slider) goToSlide(slider, Number(dotBtn.dataset.slideTo));
            return;
        }

        // 3. Handle Tile Click -> Open Popup Form
        const card = e.target.closest('.card');
        if (card) {
            e.preventDefault();
            const prop = allProjects.find(item => item.id === Number(card.dataset.id));
            openPropertyModal(prop);
        }
    });

    // Touch swipe support for mobile sliders
    let touchStartX = 0;
    grid?.addEventListener('touchstart', e => {
        if (e.target.closest('.card__slider')) touchStartX = e.touches[0].clientX;
    }, { passive: true });

    grid?.addEventListener('touchend', e => {
        const slider = e.target.closest('.card__slider');
        if (!slider || !touchStartX) return;
        const diff = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 35) goToSlide(slider, Number(slider.dataset.index) + (diff > 0 ? 1 : -1));
        touchStartX = 0;
    }, { passive: true });

    modal?.addEventListener('click', e => {
        if (e.target.closest('[data-close-modal]')) closePropertyModal();
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closePropertyModal();
    });

    leadForm?.addEventListener('submit', e => {
        e.preventDefault();
        const payload = Object.fromEntries(new FormData(leadForm).entries());
        console.log('Offplan Lead Payload:', payload);
        if (leadStatus) leadStatus.textContent = 'Thank you! Our property advisor will contact you shortly.';
        leadForm.reset();
        setTimeout(closePropertyModal, 1600);
    });

    /* ---------- Scroll & Resize Listeners ---------- */
    function checkInfiniteScroll() {
        if (!isLoadingMore && renderedCount < currentList.length && isSentinelNearOrAboveFold()) {
            appendNextBatch(true, BATCH_SIZE);
        }
    }

    if (sentinel && 'IntersectionObserver' in window) {
        const sentinelObserver = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting) checkInfiniteScroll();
        }, { rootMargin: '350px 0px 350px 0px' });
        sentinelObserver.observe(sentinel);
    }

    window.addEventListener('scroll', checkInfiniteScroll, { passive: true });
    window.addEventListener('resize', checkInfiniteScroll, { passive: true });

    /* ---------- Wire Up Controls & Load 400+ Dataset ---------- */
    root.querySelectorAll('[data-key]').forEach(createDropdown);

    const input = document.getElementById('offplanQ');
    if (input) {
        input.value = state.q;
        input.addEventListener('input', () => {
            clearTimeout(searchTimer);
            searchTimer = setTimeout(() => {
                state.q = input.value;
                apply();
            }, SEARCH_DEBOUNCE_MS);
        });
    }

    document.getElementById('offplanForm')?.addEventListener('submit', e => e.preventDefault());

    document.getElementById('offplanReset')?.addEventListener('click', () => {
        Object.assign(state, { q: '', type: '', tag: '', sort: 'newest' });
        if (input) input.value = '';
        allDropdowns.forEach(d => { d.render(); d.close(false); });
        apply();
    });

    async function init() {
        if (loaderEl) loaderEl.hidden = false;
        try {
            // Supports inline window.OFFPLAN_PROJECTS (e.g., from WordPress/PHP) OR external JSON file
            const rawData = Array.isArray(window.OFFPLAN_PROJECTS)
                ? window.OFFPLAN_PROJECTS
                : await fetch(DATA_URL).then(res => {
                    if (!res.ok) throw new Error(`HTTP ${res.status}`);
                    return res.json();
                });

            allProjects = normalizeProjects(rawData);
            apply();
        } catch (err) {
            console.error('Failed to load projects:', err);
            if (loaderEl) loaderEl.hidden = true;
            if (empty) empty.hidden = false;
        }
    }

    init();
})();