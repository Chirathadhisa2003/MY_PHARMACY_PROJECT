// Featured pharmacy information.
// Replace these sample details with your actual pharmacy data when needed.

const pharmacies = [
    {
        id: 1,
        name: "Health Plus Pharmacy",
        address: "123 Main Street, Colombo",
        hours: "8.00 AM - 9.00 PM",
        image: "assets/pharmacy-1.jpg"
    },
    {
        id: 2,
        name: "Care Pharmacy",
        address: "456 Galle Road, Colombo",
        hours: "8.00 AM - 10.00 PM",
        image: "assets/pharmacy-2.jpg"
    },
    {
        id: 3,
        name: "Royal Pharmacy",
        address: "789 Negombo Road, Negombo",
        hours: "8.00 AM - 9.00 PM",
        image: "assets/pharmacy-3.jpg"
    }
];

// Display the pharmacy cards on the home page.
const pharmacyContainer = document.getElementById("featured-pharmacies");

let pharmacyCards = "";

for (let i = 0; i < pharmacies.length; i++) {
    const pharmacy = pharmacies[i];

    pharmacyCards += `
        <a class="pharmacy-card" href="pharmacy.html?id=${pharmacy.id}">
            <img src="${pharmacy.image}" alt="${pharmacy.name}">
            <div class="pharmacy-info">
                <h3>${pharmacy.name}</h3>
                <p><span class="detail-icon">📍</span>${pharmacy.address}</p>
                <p><span class="detail-icon">◷</span>${pharmacy.hours}</p>
            </div>
        </a>
    `;
}

pharmacyContainer.innerHTML = pharmacyCards;
