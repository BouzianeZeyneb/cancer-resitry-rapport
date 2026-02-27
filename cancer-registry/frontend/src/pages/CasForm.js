import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { createCase, getPatients, getUsers } from '../utils/api';
import toast from 'react-hot-toast';

const SOUS_TYPES_SOLIDE = ['Carcinome','Adénocarcinome','Carcinome épidermoïde','Carcinome à cellules basales','Sarcôme','Mélanome','Gliome','Méningiome','Neuroblastome','Autre'];
const SOUS_TYPES_LIQUIDE = ['Leucémie aiguë lymphoblastique','Leucémie aiguë myéloblastique','Leucémie lymphoïde chronique','Leucémie myéloïde chronique','Lymphome Hodgkin','Lymphome non-Hodgkin','Myélome multiple','Autre'];

export default function CasForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const patientId = searchParams.get('patient');

  const [form, setForm] = useState({
    patient_id: patientId || '',
    type_cancer: 'Solide',
    sous_type: '',
    anomalies_genetiques: '',
    etat: 'Localisé',
    stade: '',
    taille_cancer: '',
    rapport_anatomopathologique: '',
    medecin_traitant: '',
    numero_lecteur: '',
    date_diagnostic: new Date().toISOString().slice(0, 10),
    decision_rcp: ''
  });

  const [patients, setPatients] = useState([]);
  const [medecins, setMedecins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [patientSearch, setPatientSearch] = useState('');

  useEffect(() => {
    getPatients({ limit: 50 }).then(r => setPatients(r.data.patients || r.data));
    getUsers().then(r => setMedecins(r.data.filter(u => u.role === 'medecin' || u.role === 'admin')));
  }, []);

  const set = (field, val) => setForm(prev => ({ ...prev, [field]: val }));

  const filteredPatients = patients.filter(p => {
    if (!patientSearch) return true;
    const q = patientSearch.toLowerCase();
    return `${p.nom} ${p.prenom}`.toLowerCase().includes(q) || (p.num_carte_nationale || '').includes(q);
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.patient_id || !form.type_cancer || !form.etat || !form.date_diagnostic) {
      return setError('Veuillez remplir tous les champs obligatoires');
    }
    setLoading(true);
    try {
      const res = await createCase(form);
      toast.success('Cas de cancer enregistré');
      navigate(`/cas-cancer/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'enregistrement');
    } finally {
      setLoading(false);
    }
  };

  const sousTypes = form.type_cancer === 'Solide' ? SOUS_TYPES_SOLIDE : SOUS_TYPES_LIQUIDE;

  return (
    <Layout title="Nouveau Cas de Cancer">
      <form onSubmit={handleSubmit}>
        {error && <div className="alert alert-error">{error}</div>}

        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <h2>Enregistrer un Nouveau Diagnostic</h2>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>Annuler</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Enregistrement...' : 'Enregistrer le Cas'}
              </button>
            </div>
          </div>
          <div className="card-body">
            {/* Patient selection */}
            {!patientId && (
              <div className="form-group">
                <label className="form-label">Patient *</label>
                <input
                  className="form-control"
                  placeholder="Rechercher un patient..."
                  value={patientSearch}
                  onChange={e => setPatientSearch(e.target.value)}
                  style={{ marginBottom: 8 }}
                />
                <select className="form-control" value={form.patient_id} onChange={e => set('patient_id', e.target.value)} required>
                  <option value="">Sélectionner un patient</option>
                  {filteredPatients.map(p => (
                    <option key={p.id} value={p.id}>{p.prenom} {p.nom} {p.num_carte_nationale ? `(${p.num_carte_nationale})` : ''}</option>
                  ))}
                </select>
              </div>
            )}

            {patientId && (
              <div className="alert alert-info" style={{ marginBottom: 20 }}>
                Patient pré-sélectionné depuis la fiche patient
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Type de Cancer *</label>
                <select className="form-control" value={form.type_cancer} onChange={e => { set('type_cancer', e.target.value); set('sous_type', ''); }}>
                  <option>Solide</option>
                  <option>Liquide</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Sous-type</label>
                <select className="form-control" value={form.sous_type} onChange={e => set('sous_type', e.target.value)}>
                  <option value="">Sélectionner...</option>
                  {sousTypes.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">État *</label>
                <select className="form-control" value={form.etat} onChange={e => set('etat', e.target.value)}>
                  <option>Localisé</option>
                  <option>Métastase</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Stade</label>
                <select className="form-control" value={form.stade} onChange={e => set('stade', e.target.value)}>
                  <option value="">Non déterminé</option>
                  <option>Stade I</option>
                  <option>Stade II</option>
                  <option>Stade III</option>
                  <option>Stade IV</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Taille du Cancer (mm)</label>
                <input type="number" step="0.1" className="form-control" value={form.taille_cancer} onChange={e => set('taille_cancer', e.target.value)} placeholder="Ex: 25.5" />
              </div>
              <div className="form-group">
                <label className="form-label">Date de Diagnostic *</label>
                <input type="date" className="form-control" value={form.date_diagnostic} onChange={e => set('date_diagnostic', e.target.value)} required />
              </div>
            </div>

            {form.type_cancer === 'Liquide' && (
              <div className="form-group">
                <label className="form-label">Anomalies Génétiques</label>
                <textarea className="form-control" rows={2} value={form.anomalies_genetiques} onChange={e => set('anomalies_genetiques', e.target.value)} placeholder="Décrire les anomalies génétiques détectées..." />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Rapport Anatomopathologique</label>
              <textarea className="form-control" rows={4} value={form.rapport_anatomopathologique} onChange={e => set('rapport_anatomopathologique', e.target.value)} placeholder="Saisir ou coller le rapport anatomopathologique..." />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Médecin Traitant</label>
                <select className="form-control" value={form.medecin_traitant} onChange={e => set('medecin_traitant', e.target.value)}>
                  <option value="">Sélectionner...</option>
                  {medecins.map(m => <option key={m.id} value={m.id}>Dr. {m.nom} {m.prenom}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Numéro Lecteur</label>
                <input className="form-control" value={form.numero_lecteur} onChange={e => set('numero_lecteur', e.target.value)} placeholder="Numéro de lecture" />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Décision RCP (Réunion de Concertation Pluridisciplinaire)</label>
              <textarea className="form-control" rows={3} value={form.decision_rcp} onChange={e => set('decision_rcp', e.target.value)} placeholder="Décision prise en RCP..." />
            </div>
          </div>
        </div>
      </form>
    </Layout>
  );
}
