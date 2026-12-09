
'use strict';

// Product data
const prices = {
    Black: 3797,
    White: 3797,
    Navy: 4269,
    Pink: 4269
};

const availableColors = ['Black', 'Navy', 'Pink'];
const allColors = Object.keys(prices);
const title = 'Soundcore by Anker Q20i';

const app = document.querySelector('#app');
const query = document.querySelector('#query');
const progress = document.querySelector('#progress');

const initial = () => ({
    screen: 1,
    query: 'wireless headphones',
    color: 'Black',
    qty: 1,
    cart: false,
    draftColor: 'Black',
    draftQty: 1,
    editing: false,
    alternative: null,
    message: '',
    confirmed: false,
    recoverySource: 2,
    recoveryColor: 'White'
});

let s = initial();

const money = n => '$' + (n / 100).toFixed(2);
const subtotal = () => prices[s.color] * s.qty;
const tax = () => Math.round(subtotal() * 0.081);
const total = () => subtotal() + tax();

const esc = t => String(t).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[c]));

function photo(color, cls = 'photo') {
    return `
        <img class="${cls}"
             src="images/headphones-${color.toLowerCase()}.jpg"
             alt="${color} Soundcore Q20i headphones"
             data-photo="${color}">
    `;
}

// Image fallback
app.addEventListener('error', e => {
    const img = e.target;

    if (!img.matches('img[data-photo]')) return;
    if (img.dataset.fallback) return;

    img.dataset.fallback = 'true';

    const color = img.dataset.photo;
    const fill = {
        Black: '#333',
        White: '#ddd',
        Navy: '#24334f',
        Pink: '#e8b8c4'
    }[color];

    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 200 200">
            <rect width="200" height="200" fill="white"/>
            <path d="M40 115V85a60 60 0 0 1 120 0v30"
                  fill="none" stroke="${fill}" stroke-width="15"/>
            <rect x="30" y="100" width="40" height="65"
                  rx="16" fill="${fill}" stroke="#777"/>
            <rect x="130" y="100" width="40" height="65"
                  rx="16" fill="${fill}" stroke="#777"/>
            <text x="100" y="188" text-anchor="middle"
                  font-size="12" fill="#555">
                ${color} · preview
            </text>
        </svg>
    `;

    img.src = 'data:image/svg+xml,' + encodeURIComponent(svg);
}, true);

function btn(label, action, secondary = false, extra = '') {
    return `
        <button data-action="${action}"
                class="${secondary ? 'secondary' : ''}"
                ${extra}>
            ${label}
        </button>
    `;
}

// Revision 1: Visible color availability and prices
function options(colors, selected) {
    return `
        <div class="options" aria-label="Headphone color options">
            ${colors.map(c => `
                <button class="option ${c === 'White' ? 'unavailable-option' : ''}"
                        data-color="${c}"
                        aria-pressed="${selected === c}"
                        aria-label="${c}, ${money(prices[c])}, ${
                            c === 'White'
                                ? 'unavailable, view alternatives'
                                : 'in stock'
                        }">
                    ${photo(c, '')}
                    <strong>${c}</strong>
                    <span>${money(prices[c])}</span>
                    <small class="${c === 'White' ? 'stock-out' : 'stock-in'}">
                        ${c === 'White' ? 'Unavailable' : 'In stock'}
                    </small>
                    ${c === 'White'
                        ? '<small class="alternative-link">View alternatives</small>'
                        : ''}
                </button>
            `).join('')}
        </div>
    `;
}

function quantitySelect(id, selected) {
    return `
        <label for="${id}">Quantity:</label>
        <select id="${id}">
            ${[1, 2, 3, 4, 5].map(n => `
                <option value="${n}" ${n === selected ? 'selected' : ''}>
                    ${n}
                </option>
            `).join('')}
        </select>
    `;
}

function item() {
    return `
        <div class="item">
            ${photo(s.color, 'smallphoto')}
            <div>
                <h3>${title}</h3>
                <div>Color: <strong>${s.color}</strong></div>
                <div>Quantity: ${s.qty}</div>
                <div>Unit price: ${money(prices[s.color])}</div>
            </div>
        </div>
    `;
}

// Revision 2: Direct cart and checkout editing
function editableItem() {
    return `
        <div class="item">
            ${photo(s.color, 'smallphoto')}
            <div>
                <h3>${title}</h3>
                <p>Unit price: <strong>${money(prices[s.color])}</strong></p>
                <div class="edit-controls">
                    <div class="edit-field">
                        <label for="order-color">Color:</label>
                        <select id="order-color">
                            ${allColors.map(c => `
                                <option value="${c}"
                                        ${c === s.color ? 'selected' : ''}>
                                    ${c} — ${money(prices[c])}
                                    ${c === 'White' ? ' (Unavailable)' : ''}
                                </option>
                            `).join('')}
                        </select>
                    </div>

                    <div class="edit-field">
                        ${quantitySelect('order-qty', s.qty)}
                    </div>
                </div>
                <p class="muted edit-hint">
                    Changes update your order automatically.
                </p>
            </div>
        </div>
    `;
}

function summary(checkout = false) {
    return `
        <section class="panel order-summary">
            <h2>Order summary</h2>

            <div class="line">
                <span>Items (${s.qty})</span>
                <strong>${money(subtotal())}</strong>
            </div>

            ${checkout ? `
                <div class="line">
                    <span>Shipping</span>
                    <span>$2.99</span>
                </div>
                <div class="line">
                    <span>Free shipping discount</span>
                    <span>−$2.99</span>
                </div>
                <div class="line">
                    <span>Estimated tax (8.1%)</span>
                    <span>${money(tax())}</span>
                </div>
            ` : ''}

            <div class="line total" aria-live="polite">
                <span>${checkout ? 'Order total' : 'Subtotal'}</span>
                <span>${money(checkout ? total() : subtotal())}</span>
            </div>

            ${checkout
                ? btn('Place Order', 'confirm', false, 'style="width:100%"')
                : btn('Proceed to Checkout', 'checkout')}
        </section>
    `;
}

// Revision 4: Progressive disclosure of product information
function additionalInformation() {
    return `
        <div class="additional-information">

            <details>
                <summary>Product specifications</summary>
                <table class="spec-table">
                    <tbody>
                        <tr><th>Brand</th><td>Soundcore by Anker</td></tr>
                        <tr><th>Model</th><td>Q20i</td></tr>
                        <tr><th>Connectivity</th><td>Wireless Bluetooth</td></tr>
                        <tr><th>Design</th><td>Over-ear headphones</td></tr>
                        <tr><th>Noise cancellation</th><td>Hybrid ANC</td></tr>
                        <tr><th>Battery life</th><td>40 hours with ANC</td></tr>
                        <tr><th>Microphone</th><td>Built-in</td></tr>
                    </tbody>
                </table>
            </details>

            <details>
                <summary>View product colors and images</summary>
                <div class="product-gallery">
                    ${allColors.map(c => `
                        <div>
                            ${photo(c, 'gallery-photo')}
                            <strong>${c}</strong>
                            <small class="${c === 'White' ? 'stock-out' : 'stock-in'}">
                                ${c === 'White' ? 'Unavailable' : 'In stock'}
                            </small>
                        </div>
                    `).join('')}
                </div>
            </details>

            <details>
                <summary>Sample customer reviews</summary>
                <p class="muted">
                    Illustrative reviews created for this academic prototype.
                    These are not actual customer reviews.
                </p>

                <div class="review">
                    <span class="stars">★★★★★</span>
                    <strong> Comfortable for everyday use</strong>
                    <p>Example review: Comfortable fit and useful noise cancellation.</p>
                </div>

                <div class="review">
                    <span class="stars">★★★★☆</span>
                    <strong> Good battery life</strong>
                    <p>Example review: Suitable for studying, commuting and daily listening.</p>
                </div>
            </details>

        </div>
    `;
}

// Revision 3: Progress indicator only during purchasing
function renderProgress() {
    const purchasing = s.screen >= 4 &&
        !(
            [5, 6].includes(s.screen) &&
            s.recoverySource < 4
        );

    progress.hidden = !purchasing;

    if (!purchasing) {
        progress.innerHTML = '';
        return;
    }

    let stage = 0;

    if (s.screen === 7) stage = 1;
    if (s.screen === 8) stage = 2;

    if ([5, 6].includes(s.screen)) {
        stage = s.recoverySource === 7 ? 1 : 0;
    }

    progress.innerHTML = ['Cart', 'Checkout', 'Confirmation']
        .map((label, i) => `
            <span class="step ${
                i === stage ? 'active' : i < stage ? 'past' : ''
            }" ${i === stage ? 'aria-current="step"' : ''}>
                ${i + 1}. ${label}
            </span>
        `).join('');
}

function go(n) {
    s.screen = n;
    render();
    app.focus();
    window.scrollTo(0, 0);
}

function reset() {
    s = initial();
    query.value = s.query;
    go(1);
}

function startRecovery(source) {
    s.recoverySource = source;
    s.recoveryColor = 'White';
    s.alternative = null;
    s.message = '';
    go(5);
}

function recoveryQuantity() {
    return s.recoverySource <= 3 ? s.draftQty : s.qty;
}

function finishRecovery() {
    if (!availableColors.includes(s.alternative)) return;

    const replacement = s.alternative;
    const source = s.recoverySource;

    if (source <= 3) {
        s.draftColor = replacement;
        s.message = `Color changed to ${replacement}. Your quantity has been preserved.`;
        go(source);
    } else {
        s.color = replacement;
        s.message = `Color updated to ${replacement}. Your quantity has been preserved.`;
        go(source);
    }
}

function render() {
    document.querySelector('#cart').textContent =
        `Cart (${s.cart ? s.qty : 0})`;

    renderProgress();

    let html = '';

    switch (s.screen) {

        // S1: Search results
        case 1: {
            const match =
                /headphone|wireless|soundcore|q20i|anker|bluetooth|anc/i
                    .test(s.query) || !s.query.trim();

            html = `
                <h1>Results for “${esc(s.query)}”</h1>

                ${match ? `
                    <section class="panel product">
                        ${photo('Black')}
                        <div>
                            <h2>${title}</h2>
                            <p>Hybrid Active Noise Cancelling Wireless Bluetooth Headphones</p>
                            <p class="stars">★★★★½ <span class="muted">4.5/5</span></p>
                            <div class="price">From $37.97</div>
                            <p>Hybrid ANC · Built-in microphone · 40 hours with ANC</p>

                            <div class="availability-preview">
                                <span class="stock-in">Black, Navy and Pink: In stock</span>
                                <span class="stock-out">White: Currently unavailable</span>
                            </div>

                            <p class="muted">Product preview: Black</p>
                            ${btn('View Product', 'product')}
                        </div>
                    </section>
                ` : `
                    <section class="panel">
                        <h2>No matching products</h2>
                        <p>Try searching for wireless headphones or Soundcore Q20i.</p>
                        ${btn('Restore results', 'restore')}
                    </section>
                `}
            `;
            break;
        }

        // S2: Product details with direct selection
        case 2:
            html = `
                <h1>Product details</h1>

                ${s.message ? `
                    <div class="notice" role="status">${esc(s.message)}</div>
                ` : ''}

                <section class="panel product product-details">
                    ${photo(s.draftColor)}

                    <div>
                        <h2>${title}</h2>
                        <p>Hybrid Active Noise Cancelling Wireless Bluetooth Headphones</p>
                        <p class="stars">★★★★½ 4.5/5</p>

                        <div class="price">${money(prices[s.draftColor])}</div>

                        <ul>
                            <li>Hybrid active noise cancellation</li>
                            <li>40-hour battery life with ANC</li>
                            <li>Bluetooth connectivity</li>
                            <li>Built-in microphone</li>
                            <li>Comfortable over-ear design</li>
                        </ul>

                        <h3>Choose your color</h3>
                        <p>Selected color: <strong>${s.draftColor}</strong></p>

                        ${options(allColors, s.draftColor)}

                        ${quantitySelect('qty', s.draftQty)}

                        <p class="muted subtotal-label">Item subtotal</p>
                        <p class="price subtotal-price">
                            ${money(prices[s.draftColor] * s.draftQty)}
                        </p>

                        <div class="actions">
                            ${btn('Add to Cart', 'add')}
                            ${btn('Choose Options', 'choose', true)}
                            ${btn('Back to Results', 'browse', true)}
                        </div>
                    </div>
                </section>

                <section class="panel">
                    <h2>More about this product</h2>
                    ${additionalInformation()}
                </section>
            `;
            break;

        // S3: Dedicated options screen
        case 3:
            html = `
                <h1>${s.editing ? 'Edit product options' : 'Choose product options'}</h1>

                ${s.message ? `
                    <div class="notice" role="status">${esc(s.message)}</div>
                ` : ''}

                <section class="panel product">
                    ${photo(s.draftColor)}

                    <div>
                        <h2>${title}</h2>
                        <p>Selected color: <strong>${s.draftColor}</strong></p>

                        ${options(allColors, s.draftColor)}
                        ${quantitySelect('qty', s.draftQty)}

                        <p class="muted subtotal-label">Item subtotal</p>
                        <p class="price subtotal-price">
                            ${money(prices[s.draftColor] * s.draftQty)}
                        </p>

                        <div class="actions">
                            ${btn(s.editing ? 'Update Cart' : 'Add to Cart', 'add')}
                            ${btn(
                                s.editing ? 'Cancel changes' : 'Back to Product Details',
                                s.editing ? 'cart' : 'product',
                                true
                            )}
                        </div>
                    </div>
                </section>
            `;
            break;

        // S4: Cart with inline editing
        case 4:
            html = `
                <h1>Your cart</h1>

                ${s.message ? `
                    <div class="notice" role="status">${esc(s.message)}</div>
                ` : ''}

                <div class="split">
                    <section class="panel">
                        ${editableItem()}

                        <div class="actions">
                            ${btn('Edit Options', 'edit', true)}
                            ${btn('Continue Shopping', 'browse', true)}
                        </div>
                    </section>

                    ${summary()}
                </div>
            `;
            break;

        // S5: Unavailable color recovery
        case 5:
            html = `
                <h1>Availability update</h1>

                <section class="panel">
                    <div class="error" role="alert">
                        <h2>Your preferred color is currently unavailable.</h2>
                        <p>
                            White Soundcore Q20i headphones are unavailable.
                            You can choose another color to continue.
                        </p>
                    </div>

                    <div class="item">
                        ${photo('White', 'smallphoto')}
                        <div>
                            <h3>${title}</h3>
                            <p>Requested color: White</p>
                            <p>Quantity: ${recoveryQuantity()}</p>
                        </div>
                    </div>

                    <p>
                        Your product and quantity will be preserved.
                        You do not need to restart your purchase.
                    </p>

                    <div class="actions">
                        ${btn('View Available Alternatives', 'alternatives')}
                        ${btn('Return to Previous Selection', 'cancel-recovery', true)}
                    </div>
                </section>
            `;
            break;

        // S6: Available alternatives
        case 6: {
            const qty = recoveryQuantity();

            const difference = s.alternative
                ? (prices[s.alternative] - prices.White) * qty
                : 0;

            html = `
                <h1>Choose an available color</h1>

                <section class="panel">
                    <h2>${title}</h2>
                    <p>
                        White is unavailable.
                        Your quantity of ${qty} will stay the same.
                    </p>

                    ${options(availableColors, s.alternative)}

                    ${s.alternative ? `
                        <p>
                            Updated subtotal:
                            <strong>${money(prices[s.alternative] * qty)}</strong>
                        </p>
                        <p>
                            Price difference:
                            <strong>${difference >= 0 ? '+' : '−'}${money(Math.abs(difference))}</strong>
                        </p>
                    ` : `
                        <p>Select a replacement color to continue.</p>
                    `}

                    <div class="actions">
                        ${btn(
                            'Update Selection',
                            'recover',
                            false,
                            s.alternative ? '' : 'disabled'
                        )}
                        ${btn('Back', 'unavailable', true)}
                    </div>
                </section>
            `;
            break;
        }

        // S7: Checkout with direct order correction
        case 7:
            html = `
                <h1>Review your order</h1>

                ${s.message ? `
                    <div class="notice" role="status">${esc(s.message)}</div>
                ` : ''}

                <div class="split">
                    <div>
                        <section class="panel">
                            <h2>Product information</h2>

                            ${editableItem()}

                            <div class="actions">
                                ${btn('Return to Cart', 'cart', true)}
                            </div>
                        </section>

                        <section class="panel">
                            <h2>Delivery information</h2>
                            <p>
                                Sample Customer<br>
                                123 Example Street<br>
                                Tempe, AZ 85281
                            </p>
                            <p>Standard shipping · Demo address</p>
                        </section>

                        <section class="panel">
                            <h2>Payment information</h2>
                            <p>Demo Visa ending in 1234</p>
                            <p class="muted">Simulated payment method</p>
                        </section>
                    </div>

                    <div>
                        ${summary(true)}
                        <p class="muted">
                            No actual purchase or payment will occur.
                        </p>
                    </div>
                </div>
            `;
            break;

        // S8: Existing confirmation experience preserved
        case 8:
            html = `
                <section class="panel">
                    <div class="success" aria-hidden="true">✓</div>

                    <h1>Order Confirmed!</h1>
                    <p>Your simulated order was completed successfully.</p>
                    <p>Demo order #CSE463-001</p>

                    ${item()}

                    <p class="price">Total: ${money(total())}</p>

                    <details>
                        <summary>View Order Details</summary>
                        <p>Sample Customer · 123 Example Street · Tempe, AZ 85281</p>
                        <p>Standard shipping · Demo Visa ending in 1234</p>
                        <p>Estimated tax: ${money(tax())}</p>
                    </details>

                    <div class="actions">
                        ${btn('Start New Shopping Session', 'reset')}
                    </div>
                </section>
            `;
            break;
    }

    app.innerHTML = html;
}

// Quantity and color changes
app.addEventListener('change', e => {

    if (e.target.id === 'qty') {
        s.draftQty = Number(e.target.value);
        s.message = '';
        render();
        document.querySelector('#qty')?.focus();
    }

    if (e.target.id === 'order-qty') {
        s.qty = Number(e.target.value);
        s.message = `Quantity updated to ${s.qty}. Your order total has been recalculated.`;
        render();
        document.querySelector('#order-qty')?.focus();
    }

    if (e.target.id === 'order-color') {
        const color = e.target.value;

        if (color === 'White') {
            startRecovery(s.screen);
            return;
        }

        s.color = color;
        s.message = `Color updated to ${color}. Your order total has been recalculated.`;
        render();
        document.querySelector('#order-color')?.focus();
    }
});

// Button interactions
app.addEventListener('click', e => {
    const b = e.target.closest('button');

    if (!b || b.disabled) return;

    if (b.dataset.color) {
        const color = b.dataset.color;

        if (s.screen === 6) {
            s.alternative = color;
        } else if ([2, 3].includes(s.screen)) {
            if (color === 'White') {
                startRecovery(s.screen);
                return;
            }

            s.draftColor = color;
            s.message = '';
        }

        render();
        app.querySelector(`[data-color="${color}"]`)?.focus();
        return;
    }

    switch (b.dataset.action) {

        case 'product':
            s.message = '';
            s.editing = false;
            go(2);
            break;

        case 'browse':
            s.message = '';
            go(1);
            break;

        case 'restore':
            s.query = query.value = 'wireless headphones';
            go(1);
            break;

        case 'choose':
            s.editing = false;
            go(3);
            break;

        case 'edit':
            s.editing = true;
            s.draftColor = s.color;
            s.draftQty = s.qty;
            s.message = '';
            go(3);
            break;

        case 'add':
            if (s.draftColor === 'White') {
                startRecovery(s.screen);
                break;
            }

            s.confirmed = false;
            s.color = s.draftColor;
            s.qty = s.draftQty;
            s.cart = true;
            s.message = s.editing
                ? 'Cart updated successfully.'
                : 'Product added to your cart.';
            s.editing = false;
            go(4);
            break;

        case 'cart':
            if (s.cart) {
                s.message = '';
                go(4);
            }
            break;

        case 'checkout':
            s.message = '';

            if (s.color === 'White') {
                startRecovery(4);
            } else {
                go(7);
            }
            break;

        case 'alternatives':
            s.alternative = null;
            go(6);
            break;

        case 'unavailable':
            go(5);
            break;

        case 'cancel-recovery':
            s.alternative = null;
            s.message = 'Your previous selection has been preserved.';
            go(s.recoverySource);
            break;

        case 'recover':
            finishRecovery();
            break;

        case 'confirm':
            if (s.cart && s.color !== 'White') {
                s.confirmed = true;
                s.cart = false;
                s.message = '';
                go(8);
            } else if (s.cart) {
                startRecovery(7);
            }
            break;

        case 'reset':
            reset();
            break;
    }
});

// Header navigation
document.querySelector('#search').addEventListener('submit', e => {
    e.preventDefault();
    s.query = query.value.trim();
    s.message = '';
    go(1);
});

document.querySelector('#home').addEventListener('click', e => {
    e.preventDefault();
    s.message = '';
    go(1);
});

document.querySelector('#cart').addEventListener('click', () => {
    s.message = '';
    go(s.cart ? 4 : 1);
});

document.querySelector('#reset').addEventListener('click', reset);

render();
