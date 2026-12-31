# 💊 MediFind

**Find the medicine you need, at the best price nearby.**

MediFind is a web application for Sri Lanka that lets people search for a medicine, compare prices and stock across pharmacies, and reserve it before visiting. Pharmacies keep their own stock and prices up to date.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![PHP](https://img.shields.io/badge/PHP-777BB4?logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?logo=mysql&logoColor=white)

## 📑 Contents

- [Features](#-features)
- [How It Works](#-how-it-works)
- [Tech Stack](#️-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Deployment](#️-deployment-vercel--tidb-cloud)
- [API Endpoints](#-api-endpoints)
- [Database](#️-database)
- [Limitations](#️-limitations)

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

## 🔄 How It Works

1. A customer searches for a medicine and compares pharmacies.
2. They reserve it with their name and phone number and get a code such as `MF-1A2B3C`.
3. The held quantity is removed from the available stock for 2 hours.
4. The pharmacy marks the reservation **Collected** (stock is reduced) or **Cancelled**.
5. Unclaimed reservations expire and the stock becomes available again.

The server locks the stock row while reserving, so two people cannot reserve the same last item.

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (no framework) |
| Backend | PHP (mysqli) |
| Database | MySQL / MariaDB |
| Local server | XAMPP |
| Hosting | Vercel (`vercel-php`) with TiDB Cloud |
| Icons and fonts | Font Awesome, Google Fonts |

## 📁 Project Structure

```
MY_PHARMACY_PROJECT/
├── index.html           # Home page
├── search.html          # Search, compare and reserve
├── pharmacy.html        # Pharmacy details
├── add-pharmacy.html    # Pharmacy registration
├── update-stock.html    # Pharmacy stock and reservations
├── vercel.json          # PHP runtime for Vercel
├── package.json         # Node version for Vercel
├── database/
│   └── medifind.sql     # Database schema and sample data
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
   git clone https://github.com/Chirathadhisa2003/MY_PHARMACY_PROJECT.git
   ```
2. Start **Apache** and **MySQL** from the XAMPP Control Panel.
3. Open [phpMyAdmin](http://localhost/phpmyadmin), go to **Import**, and select `database/medifind.sql`. This creates the `medifind` database with sample data.
4. Check the connection settings in `api/db.php`. The XAMPP defaults are user `root` with an empty password.
5. Open <http://localhost/MY_PHARMACY_PROJECT/>.

> Open the site through `localhost`. Opening the HTML files directly will not run the PHP code.

## 🔑 Demo Login

On the **Update Stock** page, select any sample pharmacy and use PIN `1234`.

This PIN is for testing only. On a public deployment, change it for every pharmacy, otherwise anyone can edit stock and see customers' names and phone numbers.

## ✅ Approving a New Pharmacy

There is no admin panel yet. After a pharmacy registers, find its `id` in the `pharmacies` table and run this in phpMyAdmin, replacing the PIN and id:

```sql
UPDATE pharmacies
SET status = 'approved', pin_hash = SHA2('5678', 256)
WHERE id = 5;
```

Then give the PIN to the pharmacy.

## ☁️ Deployment (Vercel + TiDB Cloud)

1. Create a database cluster on [TiDB Cloud](https://tidbcloud.com/) and run `database/medifind.sql` on it.
2. Change the sample PINs (see the SQL above).
3. Import this repository into [Vercel](https://vercel.com/).
4. Add these Environment Variables in the Vercel project settings:

   | Variable | Value |
   |---|---|
   | `DB_HOST` | Database host |
   | `DB_PORT` | Database port (TiDB Cloud uses `4000`) |
   | `DB_USER` | Database user |
   | `DB_PASS` | Database password |
   | `DB_NAME` | `medifind` |

5. Deploy. Never commit real database passwords to the repository.

## 🔌 API Endpoints

| Endpoint | Method | Purpose |
|---|---|---|
| `api/data.php` | GET | Approved pharmacies, medicines and stock (`?json=1` returns JSON) |
| `api/add-pharmacy.php` | POST | Submits a registration request |
| `api/reserve.php` | POST | Creates a reservation |
| `api/stock.php` | POST | Lists reservations, saves stock, marks collected or cancelled (PIN required) |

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

BICT (Hons) undergraduate, University of Vavuniya
GitHub: [@Chirathadhisa2003](https://github.com/Chirathadhisa2003)

---

*Sample pharmacies, prices and stock are for demonstration only. Use medicines only as advised by a qualified healthcare professional.*
