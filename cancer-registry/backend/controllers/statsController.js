const { pool } = require('../config/database');

const getDashboardStats = async (req, res) => {
  try {
    const [totalPatients] = await pool.execute('SELECT COUNT(*) as total FROM patients');
    const [totalCases] = await pool.execute('SELECT COUNT(*) as total FROM cancer_cases');
    const [enTraitement] = await pool.execute("SELECT COUNT(*) as total FROM cancer_cases WHERE statut_patient = 'En traitement'");
    const [gueris] = await pool.execute("SELECT COUNT(*) as total FROM cancer_cases WHERE statut_patient = 'Guéri'");
    const [decedes] = await pool.execute("SELECT COUNT(*) as total FROM cancer_cases WHERE statut_patient = 'Décédé'");
    const [nouveauxMois] = await pool.execute("SELECT COUNT(*) as total FROM cancer_cases WHERE MONTH(created_at) = MONTH(NOW()) AND YEAR(created_at) = YEAR(NOW())");

    const [parType] = await pool.execute(`
      SELECT type_cancer, COUNT(*) as count FROM cancer_cases GROUP BY type_cancer
    `);

    const [parSousType] = await pool.execute(`
      SELECT COALESCE(sous_type, 'Non spécifié') as label, COUNT(*) as count 
      FROM cancer_cases GROUP BY sous_type ORDER BY count DESC LIMIT 10
    `);

    const [parAge] = await pool.execute(`
      SELECT 
        CASE 
          WHEN TIMESTAMPDIFF(YEAR, p.date_naissance, CURDATE()) < 20 THEN '< 20'
          WHEN TIMESTAMPDIFF(YEAR, p.date_naissance, CURDATE()) BETWEEN 20 AND 39 THEN '20-39'
          WHEN TIMESTAMPDIFF(YEAR, p.date_naissance, CURDATE()) BETWEEN 40 AND 59 THEN '40-59'
          WHEN TIMESTAMPDIFF(YEAR, p.date_naissance, CURDATE()) BETWEEN 60 AND 79 THEN '60-79'
          ELSE '80+'
        END as tranche_age,
        COUNT(*) as count
      FROM cancer_cases cc JOIN patients p ON cc.patient_id = p.id
      GROUP BY tranche_age ORDER BY tranche_age
    `);

    const [parSexe] = await pool.execute(`
      SELECT p.sexe, COUNT(*) as count FROM cancer_cases cc JOIN patients p ON cc.patient_id = p.id GROUP BY p.sexe
    `);

    const [parMois] = await pool.execute(`
      SELECT DATE_FORMAT(date_diagnostic, '%Y-%m') as mois, COUNT(*) as count
      FROM cancer_cases WHERE date_diagnostic >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY mois ORDER BY mois
    `);

    const [parWilaya] = await pool.execute(`
      SELECT p.wilaya, COUNT(*) as count FROM cancer_cases cc JOIN patients p ON cc.patient_id = p.id
      WHERE p.wilaya IS NOT NULL AND p.wilaya != ''
      GROUP BY p.wilaya ORDER BY count DESC LIMIT 20
    `);

    const [parEtat] = await pool.execute(`
      SELECT etat, COUNT(*) as count FROM cancer_cases GROUP BY etat
    `);

    res.json({
      totaux: {
        patients: totalPatients[0].total,
        cas: totalCases[0].total,
        enTraitement: enTraitement[0].total,
        gueris: gueris[0].total,
        decedes: decedes[0].total,
        nouveauxMois: nouveauxMois[0].total
      },
      parType,
      parSousType,
      parAge,
      parSexe,
      parMois,
      parWilaya,
      parEtat
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAuditLogs = async (req, res) => {
  try {
    const [logs] = await pool.execute(`
      SELECT al.*, u.nom, u.prenom, u.email 
      FROM audit_logs al LEFT JOIN users u ON al.user_id = u.id
      ORDER BY al.created_at DESC LIMIT 100
    `);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboardStats, getAuditLogs };
