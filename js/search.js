// Get the search form elements.
const form = document.getElementById("medicineForm");
const citySelect = document.getElementById("city");
const results = document.getElementById("results");

// Add all available pharmacy cities to the city selection.
const cities = [];

PHARMACIES.forEach(function (item) {
    if (!cities.includes(item.city)) {
        cities.push(item.city);
    }
});

cities.sort();

cities.forEach(function (city) {
    const option = document.createElement("option");
    option.value = city;
    option.textContent = city;
    citySelect.appendChild(option);
});

// Read search values from the page URL.
form.elements.q.value = params.get("q") || "";
form.elements.city.value = params.get("city") || "";
form.elements.stock.value = params.get("stock") || "all";

// Search medicines and show matching pharmacy results.
function searchMedicines() {
    const searchText = form.elements.q.value.trim().toLowerCase();
    const selectedCity = form.elements.city.value;
    const onlyInStock = form.elements.stock.value === "in";

    const matchingMedicines = MEDICINES.filter(function (item) {
        return item.name.toLowerCase().includes(searchText) ||
               item.category.toLowerCase().includes(searchText);
    });

    let resultHTML = "";

    matchingMedicines.forEach(function (item) {

        // Find pharmacies that have this medicine.
        let pharmacyRows = getInventory().filter(function (stockItem) {
            return stockItem.m === item.id;
        });

        // Add pharmacy information to each stock record.
        pharmacyRows = pharmacyRows.map(function (stockItem) {
            return {
                ...stockItem,
                pharmacy: pharmacy(stockItem.p)
            };
        });

        // Apply city and stock filters.
        pharmacyRows = pharmacyRows.filter(function (row) {
            const correctCity = !selectedCity ||
                                row.pharmacy.city === selectedCity;

            const available = !onlyInStock || row.available > 0;

            return correctCity && available;
        });

        // Show the lowest price first.
        pharmacyRows.sort(function (a, b) {
            return a.price - b.price;
        });

        if (pharmacyRows.length === 0) {
            return;
        }

        // Find the lowest-priced pharmacy that has stock.
        const bestPrice = pharmacyRows.find(function (row) {
            return row.available > 0;
        });

        let tableRows = "";

        pharmacyRows.forEach(function (row) {
            const isBestPrice = bestPrice === row;

            tableRows += `
                <tr>
                    <td>
                        <a class="pharmacy-link" href="pharmacy.html?id=${row.p}">
                            ${esc(row.pharmacy.name)}
                        </a>
                        <div class="table-small">${esc(row.pharmacy.phone)}</div>
                    </td>

                    <td class="price">
                        ${rs(row.price)}
                        ${isBestPrice ? '<span class="best-badge">Cheapest in stock</span>' : ""}
                    </td>

                    <td>
                        ${stockBadge(row.available)}
                        ${row.reserved > 0 ? '<div class="table-small">' + row.reserved + " on hold</div>" : ""}
                        <div class="table-small">${freshnessBadge(row.updated)}</div>
                    </td>

                    <td>
                        ${esc(row.pharmacy.address)},
                        ${esc(row.pharmacy.city)}
                    </td>

                    <td>${esc(row.pharmacy.hours)}</td>

                    <td>
                        ${row.available > 0
                            ? '<button type="button" class="reserve-btn" data-m="' + item.id + '" data-p="' + row.p + '">Reserve</button>'
                            : '<span class="table-small">Unavailable</span>'}
                    </td>
                </tr>
            `;
        });

        resultHTML += `
            <article class="medicine-result-card">

                <h2>
                    ${esc(item.name)}
                    <span class="medicine-details">
                        ${esc(item.strength)} · ${esc(item.category)}
                    </span>
                </h2>

                <p class="medicine-description">${esc(item.desc)}</p>

                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Pharmacy</th>
                                <th>Price</th>
                                <th>Stock</th>
                                <th>Address</th>
                                <th>Hours</th>
                                <th>Reserve</th>
                            </tr>
                        </thead>

                        <tbody>
                            ${tableRows}
                        </tbody>
                    </table>
                </div>

            </article>
        `;
    });

    if (resultHTML === "") {
        resultHTML = `
            <div class="no-results">
                <h3>No medicines match your search.</h3>
                <p>Try another medicine name, city or stock option.</p>
            </div>
        `;
    }

    results.innerHTML = resultHTML;
}

// Submit the form without reloading the page.
form.addEventListener("submit", function (event) {
    event.preventDefault();

    const searchParams = new URLSearchParams(new FormData(form));

    history.replaceState(
        null,
        "",
        window.location.pathname + "?" + searchParams.toString()
    );

    searchMedicines();
});

// Show all matching results when the page first opens.
searchMedicines();


// ---------------------------------------------------------------
// Reservation: hold a medicine at a pharmacy for 2 hours
// ---------------------------------------------------------------
const modal = document.getElementById("reserveModal");
const reserveForm = document.getElementById("reserveForm");
let reserveTarget = null;

results.addEventListener("click", function (event) {
    const button = event.target.closest(".reserve-btn");
    if (!button) return;

    const row = getInventory().find(function (i) {
        return i.m === button.dataset.m && i.p === button.dataset.p;
    });

    reserveTarget = row;
    document.getElementById("reserveInfo").textContent =
        medicine(row.m).name + " " + medicine(row.m).strength + " at " +
        pharmacy(row.p).name + " – " + rs(row.price) + " each";
    reserveForm.elements.qty.max = row.available;
    reserveForm.elements.qty.value = 1;
    document.getElementById("reserveDone").hidden = true;
    reserveForm.hidden = false;
    modal.hidden = false;
});

document.getElementById("reserveClose").addEventListener("click", function () {
    modal.hidden = true;
});

reserveForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const button = reserveForm.querySelector('button[type="submit"]');
    button.disabled = true;

    try {
        // The server re-checks the stock before saving.
        const saved = await send("api/reserve.php", {
            m: reserveTarget.m,
            p: reserveTarget.p,
            qty: Number(reserveForm.elements.qty.value),
            name: reserveForm.elements.name.value.trim(),
            phone: reserveForm.elements.phone.value.trim()
        });

        reserveForm.hidden = true;
        const done = document.getElementById("reserveDone");
        done.hidden = false;
        done.innerHTML =
            "<h3>Reserved!</h3><p>Show this code at <strong>" +
            esc(pharmacy(reserveTarget.p).name) + "</strong>:</p>" +
            '<p class="reserve-code">' + esc(saved.code) + "</p>" +
            "<p>Held for 2 hours. Please pay at the pharmacy.</p>";

        await reloadInventory();
        searchMedicines();
    } catch (error) {
        alert(error.message);
    } finally {
        button.disabled = false;
    }
});
