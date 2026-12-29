# 💊 MediFind

**Find the medicine you need, at the best price nearby.**

MediFind is a web application for Sri Lanka that lets people search for a medicine, compare prices and stock across pharmacies, and reserve it before visiting. Pharmacies keep their own stock and prices up to date.

## ✨ Features

### For customers
- Search medicines by name or category
- Filter results by city and availability
- Compare prices, with the cheapest in-stock pharmacy highlighted
- See when each stock record was last updated (older than 24 hours is flagged)
- Reserve a medicine for 2 hours and receive a reservation code
- View a pharmacy's address, opening hours, phone number and medicines

### For pharmacies
- Submit a registration request (approved manually by an admin)
- Sign in with a pharmacy PIN
- Update prices and quantities
- Mark reservations as collected (stock is reduced) or cancel them

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (no framework) |
| Backend | PHP (mysqli) |
| Database | MySQL / MariaDB |
| Local server | XAMPP |
| Icons and fonts | Font Awesome, Google Fonts |

## 📁 Project Structure

```
medifind/
├── index.html           # Home page
├── search.html          # Search, compare and reserve
├── pharmacy.html        # Pharmacy details
├── add-pharmacy.html    # Pharmacy registration
├── update-stock.html    # Pharmacy stock and reservations
├── medifind.sql         # Database schema and sample data
├── api/
│   ├── db.php           # Database connection and helpers
│   ├── data.php         # Pharmacies, medicines and inventory
│   ├── add-pharmacy.php # Registration requests
│   ├── reserve.php      # Creates reservations
│   └── stock.php        # Stock updates and reservation actions
├── css/
│   └── styles.css
├── js/
│   ├── app.js           # Shared helper functions
│   ├── script.js        # Home page
│   ├── search.js        # Search and reservation
│   └── stock.js         # Stock management
└── assets/              # Images
```

## 🚀 Getting Started

### Prerequisites
- [XAMPP](https://www.apachefriends.org/) (Apache, PHP and MySQL)
- A modern web browser

### Installation

1. Clone the repository into the XAMPP `htdocs` folder:
   ```bash
   cd C:/xampp/htdocs
   git clone https://github.com/<your-username>/medifind.git
   ```
2. Start **Apache** and **MySQL** from the XAMPP Control Panel.
3. Open [phpMyAdmin](http://localhost/phpmyadmin), go to **Import**, and select `medifind.sql`. This creates the `medifind` database with sample data.
4. Check the connection settings in `api/db.php`. The XAMPP defaults are user `root` with an empty password.
5. Open <http://localhost/medifind/>.

> Open the site through `localhost`. Opening the HTML files directly will not run the PHP code.

## 🔑 Demo Login

On the **Update Stock** page, select any sample pharmacy and use PIN `1234`.

This PIN is for local testing only.

## ✅ Approving a New Pharmacy

There is no admin panel yet. After a pharmacy registers, find its `id` in the `pharmacies` table and run this in phpMyAdmin, replacing the PIN and id:

```sql
UPDATE pharmacies
SET status = 'approved', pin_hash = SHA2('5678', 256)
WHERE id = 5;
```

Then give the PIN to the pharmacy.

## 🗄️ Database

| Table | Purpose |
|---|---|
| `pharmacies` | Pharmacy details, PIN hash and approval status |
| `medicines` | Medicine name, strength, category and description |
| `inventory` | Price and quantity of each medicine at each pharmacy |
| `reservations` | Customer reservations and their status |

## ⚠️ Limitations

This is a learning project and is not ready for public deployment:

- PINs are stored as unsalted SHA-256 hashes
- There is no limit on repeated PIN attempts or reservation requests
- Customer phone numbers are not verified
- The logo upload field on the registration form is not saved yet
- Featured pharmacies on the home page are hard-coded in `js/script.js`

## 🔮 Future Improvements

- Admin dashboard for approving pharmacies
- Stronger PIN security with `password_hash()` and attempt limits
- SMS confirmation for reservations
- Location-based search for nearby pharmacies
- Pharmacy logo upload

## 👤 Author

**Your Name**
BICT (Hons) undergraduate, University of Vavuniya
GitHub: [@your-username](https://github.com/your-username)

---

*Sample pharmacies, prices and stock are for demonstration only. Use medicines only as advised by a qualified healthcare professional.*
