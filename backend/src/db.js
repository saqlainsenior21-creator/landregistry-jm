const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../../data/landregistry.db');
const dir = path.dirname(DB_PATH);
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('nla_admin','parish_officer','solicitor','public')),
      parish TEXT,
      organisation TEXT,
      active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS parcels (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      volume TEXT,
      folio TEXT,
      parcel_number TEXT UNIQUE NOT NULL,
      parish TEXT NOT NULL,
      district TEXT,
      locality TEXT,
      address TEXT,
      land_use TEXT DEFAULT 'Residential',
      area_sqm REAL,
      area_acres REAL,
      registered_owner TEXT NOT NULL,
      owner_trn TEXT,
      owner_address TEXT,
      owner_phone TEXT,
      owner_email TEXT,
      encumbrances TEXT,
      covenants TEXT,
      easements TEXT,
      status TEXT DEFAULT 'active' CHECK(status IN ('active','pending_transfer','disputed','restricted')),
      registered_date TEXT,
      last_updated TEXT DEFAULT (datetime('now')),
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS transfers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      parcel_id INTEGER NOT NULL,
      parcel_number TEXT NOT NULL,
      from_owner TEXT NOT NULL,
      to_owner TEXT NOT NULL,
      to_owner_trn TEXT,
      to_owner_address TEXT,
      to_owner_phone TEXT,
      transfer_date TEXT DEFAULT (date('now')),
      consideration_amount REAL,
      currency TEXT DEFAULT 'JMD',
      solicitor_name TEXT,
      solicitor_id INTEGER,
      stamp_duty_paid REAL,
      transfer_tax_paid REAL,
      registration_fee REAL,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','completed')),
      notes TEXT,
      documents TEXT,
      reviewed_by INTEGER,
      reviewed_at TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(parcel_id) REFERENCES parcels(id)
    );

    CREATE TABLE IF NOT EXISTS searches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      search_type TEXT NOT NULL,
      query TEXT NOT NULL,
      result_count INTEGER DEFAULT 0,
      ip_address TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS encumbrance_notices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      parcel_id INTEGER NOT NULL,
      parcel_number TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('mortgage','caveat','restriction','charge','lien','other')),
      holder TEXT NOT NULL,
      amount REAL,
      currency TEXT DEFAULT 'JMD',
      registered_date TEXT,
      expiry_date TEXT,
      status TEXT DEFAULT 'active' CHECK(status IN ('active','discharged','expired')),
      notes TEXT,
      created_by INTEGER,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(parcel_id) REFERENCES parcels(id)
    );

    CREATE TABLE IF NOT EXISTS audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      action TEXT NOT NULL,
      entity TEXT,
      entity_id INTEGER,
      details TEXT,
      ip_address TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  seedData();
}

function seedData() {
  const count = db.prepare('SELECT COUNT(*) as c FROM parcels').get().c;
  // Reseed if old/few parcels exist
  if (count > 0 && count < 35) {
    console.log('🔄 Reseeding — refreshing with full parcel set');
    db.exec('DELETE FROM encumbrance_notices; DELETE FROM transfers; DELETE FROM searches; DELETE FROM audit_log; DELETE FROM parcels; DELETE FROM users;');
  } else if (count > 0) {
    return;
  }

  // Seed admin user
  const hash = bcrypt.hashSync('LandReg#2026@', 10);
  db.prepare(`INSERT INTO users (name, email, password, role) VALUES ('NLA Administrator', 'admin@nla.gov.jm', ?, 'nla_admin')`).run(hash);
  const demoHash = bcrypt.hashSync('Demo2026!', 10);
  db.prepare(`INSERT INTO users (name, email, password, role, parish, organisation) VALUES ('Demo Solicitor', 'demo@landregistryjm.com', ?, 'solicitor', 'Kingston', 'Demo Law Firm')`).run(demoHash);

  // Seed land parcels
  const parcels = [
    // Kingston
    { parcel_number: 'KGN-001-2024', parish: 'Kingston', district: 'Downtown', locality: 'Kingston City', address: '14 King Street, Kingston', land_use: 'Commercial', area_sqm: 450, area_acres: 0.11, registered_owner: 'Caribbean Commercial Holdings Ltd', owner_trn: '123-456-789', registered_date: '2019-03-15', volume: 'K1201', folio: '456' },
    { parcel_number: 'KGN-002-2024', parish: 'Kingston', district: 'New Kingston', locality: 'New Kingston', address: '7 Trafalgar Road, Kingston 5', land_use: 'Commercial', area_sqm: 820, area_acres: 0.20, registered_owner: 'National Holdings Corporation', owner_trn: '234-567-890', registered_date: '2015-07-22', volume: 'K1345', folio: '112' },
    { parcel_number: 'KGN-003-2024', parish: 'Kingston', district: 'Liguanea', locality: 'Liguanea', address: '45 Hope Road, Kingston 6', land_use: 'Residential', area_sqm: 620, area_acres: 0.15, registered_owner: 'Marcus Wellington Brown', owner_trn: '345-678-901', registered_date: '2020-01-10', volume: 'K1567', folio: '234' },
    // St. Andrew
    { parcel_number: 'AND-001-2024', parish: 'St. Andrew', district: 'Half Way Tree', locality: 'Half Way Tree', address: '23 Constant Spring Road, Kingston 10', land_use: 'Commercial', area_sqm: 1200, area_acres: 0.30, registered_owner: 'Tropical Properties Ltd', owner_trn: '456-789-012', registered_date: '2018-05-14', volume: 'A2101', folio: '789' },
    { parcel_number: 'AND-002-2024', parish: 'St. Andrew', district: 'Barbican', locality: 'Barbican', address: '8 Barbican Road, Kingston 8', land_use: 'Residential', area_sqm: 930, area_acres: 0.23, registered_owner: 'Sharon Annette Campbell', owner_trn: '567-890-123', registered_date: '2021-09-30', volume: 'A2234', folio: '345' },
    { parcel_number: 'AND-003-2024', parish: 'St. Andrew', district: 'Cherry Gardens', locality: 'Cherry Gardens', address: '15 Cherry Close, Kingston 8', land_use: 'Residential', area_sqm: 1540, area_acres: 0.38, registered_owner: 'Rohan Alexander Reid', owner_trn: '678-901-234', registered_date: '2017-12-01', volume: 'A2456', folio: '678' },
    // St. Catherine
    { parcel_number: 'CAT-001-2024', parish: 'St. Catherine', district: 'Spanish Town', locality: 'Spanish Town', address: '12 Brunswick Avenue, Spanish Town', land_use: 'Residential', area_sqm: 780, area_acres: 0.19, registered_owner: 'Devon Christopher Williams', owner_trn: '789-012-345', registered_date: '2016-04-20', volume: 'C3101', folio: '901' },
    { parcel_number: 'CAT-002-2024', parish: 'St. Catherine', district: 'Portmore', locality: 'Portmore', address: '45 Naggo Head, Portmore', land_use: 'Residential', area_sqm: 560, area_acres: 0.14, registered_owner: 'Nadine Patricia Clarke', owner_trn: '890-123-456', registered_date: '2022-02-14', volume: 'C3234', folio: '567' },
    { parcel_number: 'CAT-003-2024', parish: 'St. Catherine', district: 'Old Harbour', locality: 'Old Harbour', address: 'Lot 23 Old Harbour Bay', land_use: 'Agricultural', area_sqm: 45000, area_acres: 11.12, registered_owner: 'Jamaica Farmers Cooperative Ltd', owner_trn: '901-234-567', registered_date: '2010-06-15', volume: 'C3456', folio: '123' },
    // St. James
    { parcel_number: 'JAM-001-2024', parish: 'St. James', district: 'Montego Bay', locality: 'Montego Bay', address: '7 Gloucester Avenue, Montego Bay', land_use: 'Commercial', area_sqm: 2100, area_acres: 0.52, registered_owner: 'MoBay Tourism Ventures Ltd', owner_trn: '012-345-678', registered_date: '2014-08-10', volume: 'J4101', folio: '234' },
    { parcel_number: 'JAM-002-2024', parish: 'St. James', district: 'Rose Hall', locality: 'Rose Hall', address: 'Rose Hall Estate, Lot 7', land_use: 'Residential', area_sqm: 1890, area_acres: 0.47, registered_owner: 'Michael Anthony Thompson', owner_trn: '123-456-780', registered_date: '2019-11-22', volume: 'J4234', folio: '890' },
    // St. Elizabeth
    { parcel_number: 'ELI-001-2024', parish: 'St. Elizabeth', district: 'Black River', locality: 'Black River', address: 'Main Street, Black River', land_use: 'Commercial', area_sqm: 680, area_acres: 0.17, registered_owner: 'South Coast Enterprises Ltd', owner_trn: '234-567-891', registered_date: '2013-03-08', volume: 'E5101', folio: '345' },
    { parcel_number: 'ELI-002-2024', parish: 'St. Elizabeth', district: 'Santa Cruz', locality: 'Santa Cruz', address: 'Lot 14 Lacovia Road, Santa Cruz', land_use: 'Agricultural', area_sqm: 120000, area_acres: 29.65, registered_owner: 'Senior Family Trust', owner_trn: '345-678-902', registered_date: '2008-01-30', volume: 'E5234', folio: '678' },
    // Manchester
    { parcel_number: 'MAN-001-2024', parish: 'Manchester', district: 'Mandeville', locality: 'Mandeville', address: '5 Ward Avenue, Mandeville', land_use: 'Residential', area_sqm: 860, area_acres: 0.21, registered_owner: 'Gloria Jean Morrison', owner_trn: '456-789-013', registered_date: '2020-07-19', volume: 'M6101', folio: '901' },
    // Clarendon
    { parcel_number: 'CLA-001-2024', parish: 'Clarendon', district: 'May Pen', locality: 'May Pen', address: '18 Longville Park, May Pen', land_use: 'Residential', area_sqm: 720, area_acres: 0.18, registered_owner: 'Winston Earl Jackson', owner_trn: '567-890-124', registered_date: '2021-04-05', volume: 'CL7101', folio: '456' },
    // St. Ann
    { parcel_number: 'ANN-001-2024', parish: 'St. Ann', district: "St. Ann's Bay", locality: "St. Ann's Bay", address: "Main Street, St. Ann's Bay", land_use: 'Commercial', area_sqm: 990, area_acres: 0.24, registered_owner: 'North Coast Realty Ltd', owner_trn: '678-901-235', registered_date: '2016-09-12', volume: 'A8101', folio: '789' },
    // Trelawny
    { parcel_number: 'TRE-001-2024', parish: 'Trelawny', district: 'Falmouth', locality: 'Falmouth', address: '3 Market Street, Falmouth', land_use: 'Commercial', area_sqm: 540, area_acres: 0.13, registered_owner: 'Trelawny Heritage Ltd', owner_trn: '789-012-346', registered_date: '2012-11-25', volume: 'T9101', folio: '234' },
    // Portland
    { parcel_number: 'POR-001-2024', parish: 'Portland', district: 'Port Antonio', locality: 'Port Antonio', address: '21 Harbour Street, Port Antonio', land_use: 'Residential', area_sqm: 1100, area_acres: 0.27, registered_owner: 'Tricia Marie Hamilton', owner_trn: '890-123-457', registered_date: '2018-06-03', volume: 'P10101', folio: '567' },
    // St. Mary
    { parcel_number: 'MAR-001-2024', parish: 'St. Mary', district: 'Port Maria', locality: 'Port Maria', address: '9 Warner Street, Port Maria', land_use: 'Residential', area_sqm: 650, area_acres: 0.16, registered_owner: 'Carlton James Bennett', owner_trn: '901-234-568', registered_date: '2023-01-15', volume: 'SM11101', folio: '890' },
    // St. Thomas
    { parcel_number: 'THO-001-2024', parish: 'St. Thomas', district: 'Morant Bay', locality: 'Morant Bay', address: '6 Queen Street, Morant Bay', land_use: 'Commercial', area_sqm: 780, area_acres: 0.19, registered_owner: 'East End Properties Ltd', owner_trn: '012-345-679', registered_date: '2015-08-20', volume: 'ST12101', folio: '123' },
    // Westmoreland
    { parcel_number: 'WES-001-2024', parish: 'Westmoreland', district: 'Savanna-la-Mar', locality: 'Savanna-la-Mar', address: '11 Great George Street, Sav-la-Mar', land_use: 'Commercial', area_sqm: 870, area_acres: 0.21, registered_owner: 'Western Enterprise Group Ltd', owner_trn: '123-456-781', registered_date: '2017-03-14', volume: 'W13101', folio: '456' },
    // Hanover
    { parcel_number: 'HAN-001-2024', parish: 'Hanover', district: 'Lucea', locality: 'Lucea', address: '4 King Street, Lucea', land_use: 'Residential', area_sqm: 590, area_acres: 0.15, registered_owner: 'Yvette Marcia Gordon', owner_trn: '234-567-892', registered_date: '2022-10-08', volume: 'H14101', folio: '789' },
    // Additional parcels — full coverage
    { parcel_number: 'KGN-004-2024', parish: 'Kingston', district: 'Half Way Tree', locality: 'Half Way Tree', address: '32 Constant Spring Road, Kingston 10', land_use: 'Commercial', area_sqm: 980, area_acres: 0.24, registered_owner: 'Kingston Property Holdings Ltd', owner_trn: '345-678-911', registered_date: '2017-04-22', volume: 'K1601', folio: '102' },
    { parcel_number: 'AND-004-2024', parish: 'St. Andrew', district: 'Mona', locality: 'Mona', address: '7 Mona Heights Drive, Kingston 6', land_use: 'Residential', area_sqm: 720, area_acres: 0.18, registered_owner: 'Andrea Patricia Henry', owner_trn: '456-789-022', registered_date: '2020-09-15', volume: 'A2580', folio: '445' },
    { parcel_number: 'AND-005-2024', parish: 'St. Andrew', district: 'Stony Hill', locality: 'Stony Hill', address: '12 Stony Hill Road, Kingston 9', land_use: 'Residential', area_sqm: 1200, area_acres: 0.30, registered_owner: 'Wellington Anthony Brown', owner_trn: '567-890-133', registered_date: '2019-11-30', volume: 'A2701', folio: '887' },
    { parcel_number: 'CAT-004-2024', parish: 'St. Catherine', district: 'Linstead', locality: 'Linstead', address: '23 King Street, Linstead', land_use: 'Commercial', area_sqm: 670, area_acres: 0.17, registered_owner: 'Linstead Trading Company Ltd', owner_trn: '678-901-244', registered_date: '2018-06-12', volume: 'C3580', folio: '321' },
    { parcel_number: 'CAT-005-2024', parish: 'St. Catherine', district: 'Bog Walk', locality: 'Bog Walk', address: 'Lot 8 Bog Walk Main Road', land_use: 'Agricultural', area_sqm: 28000, area_acres: 6.92, registered_owner: 'Caribbean Sugar Growers Ltd', owner_trn: '789-012-355', registered_date: '2012-08-20', volume: 'C3712', folio: '566' },
    { parcel_number: 'JAM-003-2024', parish: 'St. James', district: 'Ironshore', locality: 'Ironshore', address: '15 Ironshore Drive, Montego Bay', land_use: 'Residential', area_sqm: 1450, area_acres: 0.36, registered_owner: 'Patricia Anne Walker', owner_trn: '890-123-466', registered_date: '2021-05-08', volume: 'J4380', folio: '109' },
    { parcel_number: 'JAM-004-2024', parish: 'St. James', district: 'Bogue', locality: 'Bogue', address: 'Bogue Industrial Estate, Block C', land_use: 'Industrial', area_sqm: 5200, area_acres: 1.28, registered_owner: 'MoBay Manufacturing Ltd', owner_trn: '901-234-577', registered_date: '2015-02-14', volume: 'J4502', folio: '388' },
    { parcel_number: 'ELI-003-2024', parish: 'St. Elizabeth', district: 'Junction', locality: 'Junction', address: 'Lot 5 Junction Main Road', land_use: 'Residential', area_sqm: 820, area_acres: 0.20, registered_owner: 'Sandra Marie Senior', owner_trn: '012-345-688', registered_date: '2023-04-18', volume: 'E5455', folio: '901' },
    { parcel_number: 'ELI-004-2024', parish: 'St. Elizabeth', district: 'Treasure Beach', locality: 'Treasure Beach', address: 'Beachfront Lot, Treasure Beach', land_use: 'Recreational', area_sqm: 3400, area_acres: 0.84, registered_owner: 'Treasure Beach Resorts Ltd', owner_trn: '123-456-799', registered_date: '2016-11-25', volume: 'E5612', folio: '234' },
    { parcel_number: 'MAN-002-2024', parish: 'Manchester', district: 'Christiana', locality: 'Christiana', address: '14 Main Street, Christiana', land_use: 'Commercial', area_sqm: 540, area_acres: 0.13, registered_owner: 'Highland Trading Ltd', owner_trn: '234-567-800', registered_date: '2019-03-05', volume: 'M6280', folio: '478' },
    { parcel_number: 'MAN-003-2024', parish: 'Manchester', district: 'Mile Gully', locality: 'Mile Gully', address: 'Mile Gully Agricultural Estate', land_use: 'Agricultural', area_sqm: 65000, area_acres: 16.06, registered_owner: 'Manchester Coffee Cooperative', owner_trn: '345-678-922', registered_date: '2011-09-30', volume: 'M6401', folio: '712' },
    { parcel_number: 'CLA-002-2024', parish: 'Clarendon', district: 'Chapelton', locality: 'Chapelton', address: 'Chapelton Square, Lot 4', land_use: 'Commercial', area_sqm: 380, area_acres: 0.09, registered_owner: 'Chapelton Enterprise Ltd', owner_trn: '456-789-033', registered_date: '2020-12-10', volume: 'CL7280', folio: '156' },
    { parcel_number: 'CLA-003-2024', parish: 'Clarendon', district: 'Frankfield', locality: 'Frankfield', address: 'Lot 22 Frankfield District', land_use: 'Residential', area_sqm: 920, area_acres: 0.23, registered_owner: 'James Richard Cooper', owner_trn: '567-890-144', registered_date: '2022-07-08', volume: 'CL7390', folio: '589' },
    { parcel_number: 'ANN-002-2024', parish: 'St. Ann', district: 'Ocho Rios', locality: 'Ocho Rios', address: 'Main Street, Ocho Rios', land_use: 'Commercial', area_sqm: 1850, area_acres: 0.46, registered_owner: 'Ocho Rios Tourism Holdings', owner_trn: '678-901-255', registered_date: '2014-04-15', volume: 'A8290', folio: '823' },
    { parcel_number: 'ANN-003-2024', parish: "St. Ann", district: 'Discovery Bay', locality: 'Discovery Bay', address: 'Lot 12 Discovery Bay', land_use: 'Residential', area_sqm: 1100, area_acres: 0.27, registered_owner: 'Stephanie Lorraine Mills', owner_trn: '789-012-366', registered_date: '2021-08-22', volume: 'A8401', folio: '345' },
    { parcel_number: 'TRE-002-2024', parish: 'Trelawny', district: 'Duncans', locality: 'Duncans', address: 'Duncans Bay Beachfront', land_use: 'Recreational', area_sqm: 2800, area_acres: 0.69, registered_owner: 'Trelawny Beach Properties Ltd', owner_trn: '890-123-477', registered_date: '2017-10-15', volume: 'T9234', folio: '567' },
    { parcel_number: 'POR-002-2024', parish: 'Portland', district: 'Boston', locality: 'Boston', address: 'Boston Bay, Portland', land_use: 'Commercial', area_sqm: 980, area_acres: 0.24, registered_owner: 'Boston Bay Jerk Restaurant Ltd', owner_trn: '901-234-588', registered_date: '2020-05-20', volume: 'P10234', folio: '678' },
    { parcel_number: 'MAR-002-2024', parish: 'St. Mary', district: 'Annotto Bay', locality: 'Annotto Bay', address: 'Lot 7 Annotto Bay Main Road', land_use: 'Residential', area_sqm: 540, area_acres: 0.13, registered_owner: 'Marlene Patricia Forbes', owner_trn: '012-345-699', registered_date: '2023-02-28', volume: 'SM11225', folio: '912' },
    { parcel_number: 'THO-002-2024', parish: 'St. Thomas', district: 'Yallahs', locality: 'Yallahs', address: 'Yallahs Bay, Industrial Lot', land_use: 'Industrial', area_sqm: 4200, area_acres: 1.04, registered_owner: 'Yallahs Cement Manufacturing', owner_trn: '123-456-700', registered_date: '2013-07-08', volume: 'ST12234', folio: '445' },
    { parcel_number: 'WES-002-2024', parish: 'Westmoreland', district: 'Negril', locality: 'Negril', address: 'Norman Manley Boulevard, Negril', land_use: 'Commercial', area_sqm: 2400, area_acres: 0.59, registered_owner: 'Negril Beachfront Resorts Ltd', owner_trn: '234-567-811', registered_date: '2018-12-15', volume: 'W13280', folio: '789' },
    { parcel_number: 'HAN-002-2024', parish: 'Hanover', district: 'Sandy Bay', locality: 'Sandy Bay', address: 'Sandy Bay Main Road, Lot 9', land_use: 'Residential', area_sqm: 640, area_acres: 0.16, registered_owner: 'Andrew Devon Phillips', owner_trn: '345-678-933', registered_date: '2022-04-12', volume: 'H14234', folio: '901' },
  ];

  const insertParcel = db.prepare(`
    INSERT INTO parcels (parcel_number, parish, district, locality, address, land_use, area_sqm, area_acres, registered_owner, owner_trn, registered_date, volume, folio, status)
    VALUES (@parcel_number, @parish, @district, @locality, @address, @land_use, @area_sqm, @area_acres, @registered_owner, @owner_trn, @registered_date, @volume, @folio, 'active')
  `);
  parcels.forEach(p => insertParcel.run(p));

  // Sample transfers
  const transfers = [
    { parcel_id: 3, parcel_number: 'KGN-003-2024', from_owner: 'Previous Owner Ltd', to_owner: 'Marcus Wellington Brown', to_owner_trn: '345-678-901', consideration_amount: 18500000, solicitor_name: 'Thompson & Associates', stamp_duty_paid: 277500, transfer_tax_paid: 370000, registration_fee: 15000, status: 'completed' },
    { parcel_id: 7, parcel_number: 'CAT-001-2024', from_owner: 'Old Estate Holdings', to_owner: 'Devon Christopher Williams', to_owner_trn: '789-012-345', consideration_amount: 12500000, solicitor_name: 'DunnCox', stamp_duty_paid: 187500, transfer_tax_paid: 250000, registration_fee: 15000, status: 'completed' },
    { parcel_id: 25, parcel_number: 'ELI-003-2024', from_owner: 'Senior Estate', to_owner: 'Sandra Marie Senior', to_owner_trn: '012-345-688', consideration_amount: 8500000, solicitor_name: 'Rattray Patterson Rattray', stamp_duty_paid: 127500, transfer_tax_paid: 170000, registration_fee: 15000, status: 'completed' },
    { parcel_id: 10, parcel_number: 'JAM-001-2024', from_owner: 'Caribbean Tourism Group', to_owner: 'MoBay Tourism Ventures Ltd', to_owner_trn: '012-345-678', consideration_amount: 95000000, solicitor_name: 'Myers Fletcher & Gordon', stamp_duty_paid: 1425000, transfer_tax_paid: 1900000, registration_fee: 15000, status: 'pending' },
    { parcel_id: 31, parcel_number: 'ANN-002-2024', from_owner: 'Resort Holdings Caribbean', to_owner: 'Ocho Rios Tourism Holdings', to_owner_trn: '678-901-255', consideration_amount: 145000000, solicitor_name: 'Hart Muirhead Fatta', stamp_duty_paid: 2175000, transfer_tax_paid: 2900000, registration_fee: 15000, status: 'pending' },
    { parcel_id: 19, parcel_number: 'CLA-001-2024', from_owner: 'Jackson Family Trust', to_owner: 'Winston Earl Jackson', to_owner_trn: '567-890-124', consideration_amount: 9500000, solicitor_name: 'Livingston Alexander & Levy', stamp_duty_paid: 142500, transfer_tax_paid: 190000, registration_fee: 15000, status: 'approved' },
  ];
  const insertTransfer = db.prepare(`INSERT INTO transfers (parcel_id, parcel_number, from_owner, to_owner, to_owner_trn, consideration_amount, solicitor_name, stamp_duty_paid, transfer_tax_paid, registration_fee, status) VALUES (@parcel_id, @parcel_number, @from_owner, @to_owner, @to_owner_trn, @consideration_amount, @solicitor_name, @stamp_duty_paid, @transfer_tax_paid, @registration_fee, @status)`);
  transfers.forEach(t => insertTransfer.run(t));

  // Sample encumbrances
  const encumbrances = [
    { parcel_id: 1, parcel_number: 'KGN-001-2024', type: 'mortgage', holder: 'NCB Jamaica Ltd', amount: 45000000, registered_date: '2019-03-20', status: 'active' },
    { parcel_id: 2, parcel_number: 'KGN-002-2024', type: 'mortgage', holder: 'Sagicor Bank Jamaica', amount: 75000000, registered_date: '2015-08-10', status: 'active' },
    { parcel_id: 4, parcel_number: 'AND-001-2024', type: 'mortgage', holder: 'JN Bank Ltd', amount: 35000000, registered_date: '2018-05-22', status: 'active' },
    { parcel_id: 10, parcel_number: 'JAM-001-2024', type: 'caveat', holder: 'St. James Parish Council', amount: null, registered_date: '2024-06-01', status: 'active' },
    { parcel_id: 13, parcel_number: 'ELI-002-2024', type: 'restriction', holder: 'National Land Agency', amount: null, registered_date: '2008-02-15', status: 'active' },
    { parcel_id: 9, parcel_number: 'CAT-003-2024', type: 'charge', holder: 'JMMB Bank Jamaica', amount: 12000000, registered_date: '2020-11-08', status: 'active' },
    { parcel_id: 15, parcel_number: 'CLA-001-2024', type: 'mortgage', holder: 'JN Bank Ltd', amount: 6500000, registered_date: '2021-04-15', status: 'discharged' },
  ];
  const insertEnc = db.prepare(`INSERT INTO encumbrance_notices (parcel_id, parcel_number, type, holder, amount, registered_date, status) VALUES (@parcel_id, @parcel_number, @type, @holder, @amount, @registered_date, @status)`);
  encumbrances.forEach(e => insertEnc.run(e));

  // Additional NLA staff
  const officerHash = bcrypt.hashSync('Officer2026!', 10);
  db.prepare(`INSERT INTO users (name, email, password, role, parish, organisation) VALUES ('Parish Officer - Kingston', 'kingston.officer@nla.gov.jm', ?, 'parish_officer', 'Kingston', 'National Land Agency')`).run(officerHash);
  db.prepare(`INSERT INTO users (name, email, password, role, parish, organisation) VALUES ('Parish Officer - St. James', 'stjames.officer@nla.gov.jm', ?, 'parish_officer', 'St. James', 'National Land Agency')`).run(officerHash);

  console.log('✅ LandRegistry JM seeded with 44 parcels across all 14 parishes, 6 transfers, 7 encumbrances');
}

module.exports = { db, initDb };
