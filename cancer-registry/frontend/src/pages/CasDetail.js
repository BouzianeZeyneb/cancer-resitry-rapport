import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { getCase, updateCase, addTraitement, addRendezVous } from '../utils/api';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';

export default function CasDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [cas, setCas] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('info');
  const [showTraitement, setShowTraitement] = useState(false);
  const [showRdv, setShowRdv] = useState(false);

  const [traitForm, setTraitForm] = useState({ type_traitement: '', date_debut: '', date_fin: '', description: '', resultat: '' });
  const [rdvForm, setRdvForm] = useState({ date_rdv: '', motif: '', notes: '' });

  const load = () => {
    getCase(id).then(r => setCas(r.data)).catch(() => navigate('/cas-cancer')).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const handleStatusUpdate = async (newStatus) => {
    try {
      const update = { ...cas, statut_patient: newStatus };
      if (newStatus === 'Décédé') {
        const date = window.prompt('Date de décès (YYYY-MM-DD):');
        if (date) update.date_deces = date;
      }
      await updateCase(id, update);
      toast.success('Statut mis à jour');
      load();
    } catch (err) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const handleAddTraitement = async (e) => {
    e.preventDefault();
    try {
      await addTraitement({ ...traitForm, case_id: id });
      toast.success('Traitement ajouté');
      setShowTraitement(false);
      setTraitForm({ type_traitement: '', date_debut: '', date_fin: '', description: '', resultat: '' });
      load();
    } catch (err) {
      toast.error('Erreur');
    }
  };

  const handleAddRdv = async (e) => {
    e.preventDefault();
    try {
      await addRendezVous({ ...rdvForm, case_id: id, patient_id: cas.patient_id });
      toast.success('Rendez-vous planifié');
      setShowRdv(false);
      setRdvForm({ date_rdv: '', motif: '', notes: '' });
      load();
    } catch (err) {
      toast.error('Erreur');
    }
  };

  if (loading) return <Layout title="Dossier Cancer"><div className="loading-center"><div className="spinner" /></div></Layout>;
  if (!cas) return null;

  const statusClass = { 'En traitement': 'badge badge-blue', 'Guéri': 'badge badge-green', 'Décédé': 'badge badge-red' };
  const etatClass = { 'Localisé': 'badge badge-purple', 'Métastase': 'badge badge-orange' };

  return (
    <Layout title="Dossier Oncologique">
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <button className="btn btn-outline" onClick={() => navigate('/cas-cancer')}>← Retour</button>
        <button className="btn btn-outline" onClick={() => navigate(`/patients/${cas.patient_id}`)}>👤 Voir Patient</button>
      </div>

      {/* Header */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-body">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <div style={{ fontSize: 28 }}>🔬</div>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 800 }}>
                    {cas.type_cancer} {cas.sous_type ? `· ${cas.sous_type}` : ''}
                  </div>
                  <div style={{ color: '#64748b', fontSize: 13.5, marginTop: 2 }}>
                    Patient: {cas.patient_prenom} {cas.patient_nom} · Diagnostiqué le {cas.date_diagnostic ? format(parseISO(cas.date_diagnostic), 'dd/MM/yyyy') : '-'}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className={etatClass[cas.etat] || 'badge badge-gray'}>{cas.etat}</span>
                {cas.stade && <span className="badge badge-gray">{cas.stade}</span>}
                {cas.taille_cancer && <span className="badge badge-gray">{cas.taille_cancer} mm</span>}
                <span className={statusClass[cas.statut_patient] || 'badge badge-gray'}>{cas.statut_patient}</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 160 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Changer Statut</div>
              {['En traitement', 'Guéri', 'Décédé'].map(s => (
                <button key={s}
                  className={`btn btn-sm ${cas.statut_patient === s ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => handleStatusUpdate(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab ${tab === 'info' ? 'active' : ''}`} onClick={() => setTab('info')}>Informations Médicales</button>
        <button className={`tab ${tab === 'traitements' ? 'active' : ''}`} onClick={() => setTab('traitements')}>Traitements ({cas.traitements?.length || 0})</button>
        <button className={`tab ${tab === 'rdv' ? 'active' : ''}`} onClick={() => setTab('rdv')}>Rendez-vous ({cas.rendez_vous?.length || 0})</button>
      </div>

      {tab === 'info' && (
        <div className="card">
          <div className="card-header"><h2>Informations Médicales</h2></div>
          <div className="card-body">
            <div className="info-grid" style={{ marginBottom: 24 }}>
              <div className="info-item"><label>Type de Cancer</label><span>{cas.type_cancer}</span></div>
              <div className="info-item"><label>Sous-type</label><span>{cas.sous_type || '-'}</span></div>
              <div className="info-item"><label>État</label><span>{cas.etat}</span></div>
              <div className="info-item"><label>Stade</label><span>{cas.stade || '-'}</span></div>
              <div className="info-item"><label>Taille</label><span>{cas.taille_cancer ? `${cas.taille_cancer} mm` : '-'}</span></div>
              <div className="info-item"><label>Médecin</label><span>{cas.medecin_nom ? `Dr. ${cas.medecin_nom} ${cas.medecin_prenom}` : '-'}</span></div>
              <div className="info-item"><label>N° Lecteur</label><span style={{ fontFamily: 'JetBrains Mono' }}>{cas.numero_lecteur || '-'}</span></div>
              {cas.date_deces && <div className="info-item"><label>Date de Décès</label><span>{format(parseISO(cas.date_deces), 'dd/MM/yyyy')}</span></div>}
            </div>

            {cas.anomalies_genetiques && (
              <div style={{ marginBottom: 16 }}>
                <div className="form-label">Anomalies Génétiques</div>
                <div style={{ background: '#f8fafc', padding: 12, borderRadius: 8, fontSize: 13.5 }}>{cas.anomalies_genetiques}</div>
              </div>
            )}

            {cas.rapport_anatomopathologique && (
              <div style={{ marginBottom: 16 }}>
                <div className="form-label">Rapport Anatomopathologique</div>
                <div style={{ background: '#f8fafc', padding: 12, borderRadius: 8, fontSize: 13.5, whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>{cas.rapport_anatomopathologique}</div>
              </div>
            )}

            {cas.decision_rcp && (
              <div>
                <div className="form-label">Décision RCP</div>
                <div style={{ background: '#f0f4f8', border: '1px solid #cbd5e1', padding: 14, borderRadius: 8, fontSize: 13.5 }}>{cas.decision_rcp}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'traitements' && (
        <div className="card">
          <div className="card-header">
            <h2>Traitements</h2>
            <button className="btn btn-primary btn-sm" onClick={() => setShowTraitement(true)}>+ Ajouter</button>
          </div>
          {!cas.traitements?.length ? (
            <div className="empty-state"><h3>Aucun traitement enregistré</h3></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Type</th><th>Début</th><th>Fin</th><th>Description</th><th>Résultat</th></tr></thead>
                <tbody>
                  {cas.traitements.map(t => (
                    <tr key={t.id}>
                      <td><span className="badge badge-blue">{t.type_traitement}</span></td>
                      <td>{t.date_debut ? format(parseISO(t.date_debut), 'dd/MM/yyyy') : '-'}</td>
                      <td>{t.date_fin ? format(parseISO(t.date_fin), 'dd/MM/yyyy') : 'En cours'}</td>
                      <td style={{ fontSize: 12.5, maxWidth: 200 }}>{t.description || '-'}</td>
                      <td style={{ fontSize: 12.5 }}>{t.resultat || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'rdv' && (
        <div className="card">
          <div className="card-header">
            <h2>Rendez-vous</h2>
            <button className="btn btn-primary btn-sm" onClick={() => setShowRdv(true)}>+ Planifier</button>
          </div>
          {!cas.rendez_vous?.length ? (
            <div className="empty-state"><h3>Aucun rendez-vous planifié</h3></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Date</th><th>Motif</th><th>Statut</th><th>Notes</th></tr></thead>
                <tbody>
                  {cas.rendez_vous.map(r => (
                    <tr key={r.id}>
                      <td>{r.date_rdv ? format(new Date(r.date_rdv), 'dd/MM/yyyy HH:mm') : '-'}</td>
                      <td>{r.motif || '-'}</td>
                      <td><span className={{ 'Effectué': 'badge badge-green', 'Annulé': 'badge badge-red', 'Planifié': 'badge badge-blue' }[r.statut] || 'badge badge-gray'}>{r.statut}</span></td>
                      <td>{r.notes || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Modal Traitement */}
      {showTraitement && (
        <div className="modal-overlay" onClick={() => setShowTraitement(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Ajouter un Traitement</h3>
              <button className="btn-icon" onClick={() => setShowTraitement(false)}>✕</button>
            </div>
            <form onSubmit={handleAddTraitement}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Type de Traitement *</label>
                  <select className="form-control" value={traitForm.type_traitement} onChange={e => setTraitForm({ ...traitForm, type_traitement: e.target.value })} required>
                    <option value="">Sélectionner...</option>
                    <option>Chirurgie</option>
                    <option>Chimiothérapie</option>
                    <option>Radiothérapie</option>
                    <option>Immunothérapie</option>
                    <option>Hormonothérapie</option>
                    <option>Thérapie ciblée</option>
                    <option>Soins palliatifs</option>
                    <option>Autre</option>
                  </select>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Date de début</label>
                    <input type="date" className="form-control" value={traitForm.date_debut} onChange={e => setTraitForm({ ...traitForm, date_debut: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Date de fin</label>
                    <input type="date" className="form-control" value={traitForm.date_fin} onChange={e => setTraitForm({ ...traitForm, date_fin: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" rows={3} value={traitForm.description} onChange={e => setTraitForm({ ...traitForm, description: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Résultat</label>
                  <textarea className="form-control" rows={2} value={traitForm.resultat} onChange={e => setTraitForm({ ...traitForm, resultat: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowTraitement(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">Ajouter</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal RDV */}
      {showRdv && (
        <div className="modal-overlay" onClick={() => setShowRdv(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Planifier un Rendez-vous</h3>
              <button className="btn-icon" onClick={() => setShowRdv(false)}>✕</button>
            </div>
            <form onSubmit={handleAddRdv}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Date et Heure *</label>
                  <input type="datetime-local" className="form-control" value={rdvForm.date_rdv} onChange={e => setRdvForm({ ...rdvForm, date_rdv: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Motif</label>
                  <input className="form-control" value={rdvForm.motif} onChange={e => setRdvForm({ ...rdvForm, motif: e.target.value })} placeholder="Motif du rendez-vous" />
                </div>
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea className="form-control" rows={3} value={rdvForm.notes} onChange={e => setRdvForm({ ...rdvForm, notes: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowRdv(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">Planifier</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
