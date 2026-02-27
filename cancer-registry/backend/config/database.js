const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'cancer_registry',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const initDatabase = async () => {
  const conn = await pool.getConnection();
  try {
    // Users table
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY,
        nom VARCHAR(100) NOT NULL,
        prenom VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('admin','medecin','laboratoire','epidemiologie') NOT NULL DEFAULT 'medecin',
        actif BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Patients table
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS patients (
        id VARCHAR(36) PRIMARY KEY,
        nom VARCHAR(100) NOT NULL,
        prenom VARCHAR(100) NOT NULL,
        date_naissance DATE NOT NULL,
        sexe ENUM('M','F') NOT NULL,
        telephone VARCHAR(20),
        num_carte_nationale VARCHAR(50) UNIQUE,
        num_carte_chifa VARCHAR(50),
        adresse TEXT,
        commune VARCHAR(100),
        wilaya VARCHAR(100),
        latitude DECIMAL(10,8),
        longitude DECIMAL(11,8),
        fumeur BOOLEAN DEFAULT false,
        alcool BOOLEAN DEFAULT false,
        activite_sportive BOOLEAN DEFAULT false,
        autres_medicaments TEXT,
        autres_facteurs_risque TEXT,
        created_by VARCHAR(36),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    // Cancer cases table
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS cancer_cases (
        id VARCHAR(36) PRIMARY KEY,
        patient_id VARCHAR(36) NOT NULL,
        type_cancer ENUM('Solide','Liquide') NOT NULL,
        sous_type VARCHAR(200),
        anomalies_genetiques TEXT,
        etat ENUM('Localisé','Métastase') NOT NULL,
        stade VARCHAR(50),
        taille_cancer DECIMAL(10,2),
        rapport_anatomopathologique TEXT,
        medecin_traitant VARCHAR(36),
        medecin_inapte VARCHAR(36),
        numero_lecteur VARCHAR(100),
        date_diagnostic DATE NOT NULL,
        statut_patient ENUM('En traitement','Guéri','Décédé') DEFAULT 'En traitement',
        date_deces DATE,
        decision_rcp TEXT,
        created_by VARCHAR(36),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
        FOREIGN KEY (medecin_traitant) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    // Treatments table
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS traitements (
        id VARCHAR(36) PRIMARY KEY,
        case_id VARCHAR(36) NOT NULL,
        type_traitement VARCHAR(200) NOT NULL,
        date_debut DATE,
        date_fin DATE,
        description TEXT,
        resultat TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (case_id) REFERENCES cancer_cases(id) ON DELETE CASCADE
      )
    `);

    // Appointments table
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS rendez_vous (
        id VARCHAR(36) PRIMARY KEY,
        case_id VARCHAR(36) NOT NULL,
        patient_id VARCHAR(36) NOT NULL,
        medecin_id VARCHAR(36),
        date_rdv DATETIME NOT NULL,
        motif VARCHAR(200),
        notes TEXT,
        statut ENUM('Planifié','Effectué','Annulé') DEFAULT 'Planifié',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (case_id) REFERENCES cancer_cases(id) ON DELETE CASCADE,
        FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
      )
    `);

    // Audit log table
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36),
        action VARCHAR(100) NOT NULL,
        table_name VARCHAR(100),
        record_id VARCHAR(36),
        details TEXT,
        ip_address VARCHAR(45),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create default admin user
    const bcrypt = require('bcryptjs');
    const { v4: uuidv4 } = require('uuid');
    const [existing] = await conn.execute('SELECT id FROM users WHERE email = ?', ['admin@registre-cancer.dz']);
    if (existing.length === 0) {
      const hashedPassword = await bcrypt.hash('Admin@2024', 10);
      await conn.execute(
        'INSERT INTO users (id, nom, prenom, email, password, role) VALUES (?, ?, ?, ?, ?, ?)',
        [uuidv4(), 'Administrateur', 'Système', 'admin@registre-cancer.dz', hashedPassword, 'admin']
      );
      console.log('✅ Admin user created: admin@registre-cancer.dz / Admin@2024');
    }

    console.log('✅ Database initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
    throw error;
  } finally {
    conn.release();
  }
};

module.exports = { pool, initDatabase };
