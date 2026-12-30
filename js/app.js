// Common helper functions used by the MediFind pages.

const params = new URLSearchParams(window.location.search);

function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (character) {
        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return replacements[character];
    });
}

function rs(price) {
    return "Rs. " + Number(price).toFixed(2);
}

function pharmacy(id) {
    return PHARMACIES.find(function (item) {
        return String(item.id) === String(id);
    });
}

function medicine(id) {
    return MEDICINES.find(function (item) {
        return String(item.id) === String(id);
    });
}

function stockBadge(quantity) {
    if (Number(quantity) > 0) {
        return '<span class="stock-available">In Stock</span>';
    }

    return '<span class="stock-empty">Out of Stock</span>';
}

// ---------------------------------------------------------------
// Database (through the PHP files in the api folder)
// ---------------------------------------------------------------

const STALE_HOURS = 24;    // data older than this is marked as "may be outdated"

// Send data to a PHP file and get the answer back.
async function send(url, data) {
    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    const result = await response.json().catch(function () { return {}; });
    if (!response.ok) {
        throw new Error(result.error || "Server error. Check that MySQL is running.");
    }
    return result;
}

// Get the latest stock from the database again.
async function reloadInventory() {
    const response = await fetch("api/data.php?json=1");
    const data = await response.json();
    BASE_INVENTORY.splice(0, BASE_INVENTORY.length, ...data.inventory);
}

// Stock from the database, minus items held for customers.
function getInventory() {
    return BASE_INVENTORY.map(function (item) {
        return { ...item, available: Math.max(0, item.qty - item.reserved) };
    });
}

function hoursSince(iso) {
    return (Date.now() - new Date(iso).getTime()) / 3600000;
}

function timeAgo(iso) {
    const h = hoursSince(iso);
    if (h < 1) return "Updated just now";
    if (h < 24) return "Updated " + Math.floor(h) + " h ago";
    return "Updated " + Math.floor(h / 24) + " day(s) ago";
}

function freshnessBadge(iso) {
    const old = hoursSince(iso) > STALE_HOURS;
    return '<span class="fresh ' + (old ? "fresh-old" : "fresh-ok") + '">' +
        timeAgo(iso) + (old ? " – call to confirm" : "") + "</span>";
}
