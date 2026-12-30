// Pharmacy page: update stock/prices and manage reservations.
const select = document.getElementById("pharmacySelect");
const panel = document.getElementById("panel");
let currentPharmacy = null;
let currentPin = "";
let holds = [];

PHARMACIES.forEach(function (p) {
    select.innerHTML += '<option value="' + p.id + '">' + esc(p.name) + " (" + esc(p.city) + ")</option>";
});

// Every request includes the PIN; the server checks it.
async function request(data) {
    const result = await send("api/stock.php", { p: currentPharmacy, pin: currentPin, ...data });
    holds = result.reservations;
    await reloadInventory();
    draw();
}

document.getElementById("loginForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    const msg = document.getElementById("loginMsg");
    currentPharmacy = select.value;
    currentPin = document.getElementById("pin").value;
    panel.hidden = true;

    try {
        await request({ action: "list" });
        msg.textContent = "";
        document.getElementById("panelTitle").textContent = pharmacy(currentPharmacy).name;
        panel.hidden = false;
    } catch (error) {
        msg.textContent = error.message;
    }
});

function draw() {
    const inventory = getInventory();

    // Show every medicine, so a new pharmacy can add its stock too.
    document.getElementById("stockRows").innerHTML = MEDICINES.map(function (m) {
        const r = inventory.find(function (i) { return i.m === m.id && i.p === currentPharmacy; });
        return "<tr>" +
            "<td>" + esc(m.name) + " " + esc(m.strength) + "</td>" +
            '<td><input class="mini-input" type="number" min="0" step="0.01" value="' + (r ? r.price : "") + '" data-f="price" data-m="' + m.id + '"></td>' +
            '<td><input class="mini-input" type="number" min="0" step="1" value="' + (r ? r.qty : "") + '" data-f="qty" data-m="' + m.id + '"></td>' +
            "<td>" + (r ? freshnessBadge(r.updated) : "Not listed yet") + "</td>" +
            '<td><button type="button" class="reserve-btn save-row" data-m="' + m.id + '">Save</button></td></tr>';
    }).join("");

    document.getElementById("reservationRows").innerHTML = holds.length === 0
        ? '<tr><td colspan="6" class="table-small">No active reservations.</td></tr>'
        : holds.map(function (r) {
            return "<tr><td><strong>" + esc(r.code) + "</strong></td>" +
                "<td>" + esc(r.name) + '<div class="table-small">' + esc(r.phone) + "</div></td>" +
                "<td>" + esc(medicine(r.m).name) + "</td><td>" + r.qty + "</td>" +
                "<td>" + new Date(r.expires).toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"}) + "</td>" +
                '<td><button type="button" class="reserve-btn" data-act="collected" data-code="' + esc(r.code) + '">Collected</button> ' +
                '<button type="button" class="reserve-btn cancel-btn" data-act="cancel" data-code="' + esc(r.code) + '">Cancel</button></td></tr>';
        }).join("");
}

document.getElementById("stockRows").addEventListener("click", async function (event) {
    const button = event.target.closest(".save-row");
    if (!button) return;

    const m = button.dataset.m;
    const priceText = document.querySelector('[data-f="price"][data-m="' + m + '"]').value;
    const qtyText = document.querySelector('[data-f="qty"][data-m="' + m + '"]').value;
    const price = Number(priceText);
    const qty = Number(qtyText);

    if (priceText === "" || qtyText === "" || !(price >= 0) || !Number.isInteger(qty) || qty < 0) {
        alert("Enter a valid price and a whole-number quantity (0 or more).");
        return;
    }

    try {
        await request({ action: "save", m: m, price: price, qty: qty });
    } catch (error) {
        alert(error.message);
    }
});

document.getElementById("reservationRows").addEventListener("click", async function (event) {
    const button = event.target.closest("[data-act]");
    if (!button) return;

    try {
        await request({ action: button.dataset.act, code: button.dataset.code });
    } catch (error) {
        alert(error.message);
    }
});
