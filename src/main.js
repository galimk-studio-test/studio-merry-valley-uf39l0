import './styles.css';

/** @typedef {{ name: string, symbol: string, date: string, vibe: string, note: string, lucky: string, color: string }} Sign */
/** @typedef {{ type?: string, id?: { ticker?: unknown } }} InstrumentContext */

/** @type {Sign[]} */
const signs = [
    { name: 'Aries', symbol: '♈', date: 'Mar 21 – Apr 19', vibe: 'Big main-character energy', note: 'A tiny bold move opens a door. Send the message, pitch the idea, or finally name that folder “final-final”.', lucky: '3', color: 'tomato red' },
    { name: 'Taurus', symbol: '♉', date: 'Apr 20 – May 20', vibe: 'Soft life, sharp instincts', note: 'Protect your peace and your calendar. The best opportunity today arrives wearing very comfy shoes.', lucky: '6', color: 'moss green' },
    { name: 'Gemini', symbol: '♊', date: 'May 21 – Jun 20', vibe: 'Two tabs ahead of everyone', note: 'Your curiosity is the whole strategy. Ask the second question; the interesting answer is hiding right behind the first.', lucky: '5', color: 'electric blue' },
    { name: 'Cancer', symbol: '♋', date: 'Jun 21 – Jul 22', vibe: 'Tender heart, titanium shell', note: 'A familiar place gives you a fresh idea. Take the scenic route, and let someone else bring the snacks.', lucky: '2', color: 'moonlit silver' },
    { name: 'Leo', symbol: '♌', date: 'Jul 23 – Aug 22', vibe: 'Quietly stealing the spotlight', note: 'You don’t need a grand entrance; your work already has one. Share the thing you’ve been polishing in secret.', lucky: '1', color: 'disco gold' },
    { name: 'Virgo', symbol: '♍', date: 'Aug 23 – Sep 22', vibe: 'Organized chaos, but make it chic', note: 'One thoughtful edit beats twelve new plans. Clear a little space and your next step will practically wave at you.', lucky: '4', color: 'lavender' },
    { name: 'Libra', symbol: '♎', date: 'Sep 23 – Oct 22', vibe: 'Charm with excellent boundaries', note: 'Choose what feels balanced, not merely what looks pretty on paper. A kind “not today” is very much a power move.', lucky: '7', color: 'peach fizz' },
    { name: 'Scorpio', symbol: '♏', date: 'Oct 23 – Nov 21', vibe: 'Mysterious, with a spreadsheet', note: 'Your excellent radar is picking up a useful detail. Trust the evidence, keep one card close, and let the reveal be yours.', lucky: '8', color: 'plum velvet' },
    { name: 'Sagittarius', symbol: '♐', date: 'Nov 22 – Dec 21', vibe: 'Passport energy, inbox reality', note: 'A new point of view is closer than a plane ticket. Say yes to the detour, the odd book, or the unplanned coffee.', lucky: '9', color: 'tangerine' },
    { name: 'Capricorn', symbol: '♑', date: 'Dec 22 – Jan 19', vibe: 'CEO of making it happen', note: 'Steady is a plot twist too. The small thing you finish today will make tomorrow feel suspiciously easy.', lucky: '10', color: 'deep teal' },
    { name: 'Aquarius', symbol: '♒', date: 'Jan 20 – Feb 18', vibe: 'A delightful glitch in the matrix', note: 'Your weird idea is the useful one. Bring it out of the notes app and into a room with other humans.', lucky: '11', color: 'neon lilac' },
    { name: 'Pisces', symbol: '♓', date: 'Feb 19 – Mar 20', vibe: 'Dreamy, but reading the room', note: 'Your imagination has good intel today. Capture the thought before it floats away, then give it one practical next step.', lucky: '12', color: 'sea-glass' },
];

const app = document.querySelector('#app');
if (!app) throw new Error('App root not found');

app.innerHTML = `
    <header class="topbar">
        <div class="brand-mark" aria-hidden="true">✳</div>
        <div class="brand-copy"><p class="eyebrow">YOUR DAILY COSMIC SIDE-EYE</p><h1>Cosmic forecast</h1></div>
        <label class="sign-picker"><span class="sr-only">Choose your zodiac sign</span><select id="sign-select" aria-label="Choose your zodiac sign"></select></label>
    </header>
    <main class="state-shell" aria-live="polite">
        <section class="state-panel loading-panel is-visible" data-state="loading" aria-label="Loading horoscope">
            <span class="skeleton skeleton-title"></span><span class="skeleton skeleton-line"></span><span class="skeleton skeleton-line short"></span>
        </section>
        <section class="state-panel" data-state="empty">
            <span class="empty-star" aria-hidden="true">✦</span><h2>Pick your cosmic avatar</h2><p>Choose a sign up top and the universe will get back to you. Probably.</p><button class="action-button" type="button" data-action="choose">Choose a sign</button>
        </section>
        <section class="state-panel" data-state="error">
            <span class="empty-star" aria-hidden="true">☄</span><h2>Mercury did a weird thing</h2><p id="error-copy">Your forecast took an unexpected detour.</p><button class="action-button" type="button" data-action="retry">Try again</button>
        </section>
        <section class="state-panel" data-state="stale">
            <span class="empty-star" aria-hidden="true">⌛</span><h2>This forecast is so yesterday</h2><p>The stars have moved on. Tap for a fresh daily reading.</p><button class="action-button" type="button" data-action="refresh">Refresh today’s forecast</button>
        </section>
        <section class="state-panel reading" data-state="data">
            <div class="reading-main">
                <div class="sign-badge" id="sign-symbol" aria-hidden="true">♈</div>
                <div class="reading-copy"><div class="reading-meta"><span id="sign-date"></span><span class="meta-dot">✦</span><span id="reading-date"></span></div><h2 id="sign-vibe"></h2><p id="sign-note"></p></div>
            </div>
            <div class="reading-footer"><span class="lucky"><span aria-hidden="true">✷</span> Lucky number <strong id="lucky-number"></strong></span><span class="color-note">COLOR OF THE DAY <strong id="lucky-color"></strong></span></div>
            <div class="market-context" id="market-context" aria-live="polite"><span id="market-label"></span><button id="share-context" type="button" class="share-button">Share with workspace ↗</button></div>
        </section>
    </main>
`;

/** @type {Record<string, HTMLElement>} */
const panels = Object.fromEntries([...app.querySelectorAll('[data-state]')].map((panel) => [panel.dataset.state, panel]));
/** @param {'loading'|'empty'|'error'|'stale'|'data'} state */
function showState(state) {
    for (const [name, panel] of Object.entries(panels)) panel.classList.toggle('is-visible', name === state);
}

const select = /** @type {HTMLSelectElement} */ (app.querySelector('#sign-select'));
const titleCase = (text) => text;
const placeholder = document.createElement('option');
placeholder.value = '';
placeholder.textContent = 'Your sign';
select.append(placeholder);
for (const sign of signs) {
    const option = document.createElement('option');
    option.value = sign.name;
    option.textContent = `${sign.symbol}  ${titleCase(sign.name)}`;
    select.append(option);
}

const getToday = () => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date());
const getDayKey = () => new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
let loadedDay = getDayKey();
let selectedSign = '';
/** @type {{ type: 'fdc3.instrument', id: { ticker: string } } | null} */
let activeInstrument = null;

function renderReading() {
    const sign = signs.find((entry) => entry.name === selectedSign);
    if (!sign) {
        showState('empty');
        return;
    }
    app.querySelector('#sign-symbol').textContent = sign.symbol;
    app.querySelector('#sign-date').textContent = sign.date;
    app.querySelector('#reading-date').textContent = `TODAY · ${getToday()}`;
    app.querySelector('#sign-vibe').textContent = sign.vibe;
    const note = activeInstrument ? `${sign.note} ${activeInstrument.id.ticker} is in your orbit, too.` : sign.note;
    app.querySelector('#sign-note').textContent = note;
    app.querySelector('#lucky-number').textContent = sign.lucky;
    app.querySelector('#lucky-color').textContent = sign.color;
    const marketContext = app.querySelector('#market-context');
    marketContext.classList.toggle('is-visible', Boolean(activeInstrument));
    app.querySelector('#market-label').textContent = activeInstrument ? `In orbit: ${activeInstrument.id.ticker}` : '';
    showState('data');
}

function initFdc3() {
    if (typeof window.fdc3 === 'undefined') return;
    try {
        window.fdc3.addContextListener('fdc3.instrument', (context) => {
            try {
                /** @type {InstrumentContext} */
                const instrument = context;
                const ticker = instrument?.id?.ticker;
                if (instrument?.type !== 'fdc3.instrument' || typeof ticker !== 'string' || !/^[a-z0-9.^_-]{1,20}$/i.test(ticker)) return;
                const normalized = ticker.toUpperCase();
                if (activeInstrument?.id.ticker === normalized) return;
                activeInstrument = { type: 'fdc3.instrument', id: { ticker: normalized } };
                if (selectedSign && getDayKey() === loadedDay) renderReading();
            } catch {
                // Context is optional; malformed data must not interrupt the horoscope.
            }
        });
    } catch {
        // FDC3 is optional in preview and standalone contexts.
    }
}

function broadcastInstrument() {
    if (typeof window.fdc3 === 'undefined' || !activeInstrument) return;
    try {
        window.fdc3.broadcast({ type: 'fdc3.instrument', id: { ticker: activeInstrument.id.ticker } });
    } catch {
        // Keep the reading available if the workspace broker is offline.
    }
}

select.addEventListener('change', () => {
    selectedSign = select.value;
    if (selectedSign) renderReading();
    else showState('empty');
});
app.querySelector('[data-action="choose"]').addEventListener('click', () => select.focus());
app.querySelector('[data-action="retry"]').addEventListener('click', () => renderReading());
app.querySelector('[data-action="refresh"]').addEventListener('click', () => {
    loadedDay = getDayKey();
    renderReading();
});
app.querySelector('#share-context').addEventListener('click', broadcastInstrument);

function checkForStaleReading() {
    if (selectedSign && getDayKey() !== loadedDay) showState('stale');
}
document.addEventListener('visibilitychange', checkForStaleReading);
window.setInterval(checkForStaleReading, 60_000);

function syncTheme() {
    // Components use the theme tokens directly, so CSS recalculates all colors on either change.
    app.dataset.themeReady = String(Boolean(getComputedStyle(document.documentElement).getPropertyValue('--color-bg')));
}
const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
colorScheme.addEventListener?.('change', syncTheme);
const themeObserver = new MutationObserver(syncTheme);
themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
syncTheme();

initFdc3();
showState('loading');
try {
    select.value = 'Aries';
    selectedSign = 'Aries';
    renderReading();
} catch {
    app.querySelector('#error-copy').textContent = 'Your forecast took an unexpected detour. Give it another try.';
    showState('error');
}
