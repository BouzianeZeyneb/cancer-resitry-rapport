import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { createPatient, updatePatient, getPatient } from '../utils/api';
import toast from 'react-hot-toast';

const WILAYAS = ['Adrar','Chlef','Laghouat','Oum El Bouaghi','Batna','Béjaïa','Biskra','Béchar','Blida','Bouira','Tamanrasset','Tébessa','Tlemcen','Tiaret','Tizi Ouzou','Alger','Djelfa','Jijel','Sétif','Saïda','Skikda','Sidi Bel Abbès','Annaba','Guelma','Constantine','Médéa','Mostaganem','MSila','Mascara','Ouargla','Oran','El Bayadh','Illizi','Bordj Bou Arréridj','Boumerdès','El Tarf','Tindouf','Tissemsilt','El Oued','Khenchela','Souk Ahras','Tipaza','Mila','Aïn Defla','Naâma','Aïn Témouchent','Ghardaïa','Relizane','Timimoun','Bordj Badji Mokhtar','Ouled Djellal','Béni Abbès','In Salah','In Guezzam','Touggourt','Djanet','El MGhair','El Meniaa'];

const initialForm = {
  nom: '', prenom: '', date_naissance: '', sexe: 'M', telephone: '',
  num_carte_nationale: '', num_carte_chifa: '', adresse: '', commune: '', wilaya: '',
  fumeur: false, alcool: false, activite_sportive: false,
  autres_medicaments: '', autres_facteurs_risque: ''
};

export default function PatientForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('infos');
  const isEdit = Boolean(id);

  useEffect(() => {
    if (isEdit) {
      getPatient(id).then(r => {
        const p = r.data;
        setForm({
          nom: p.nom || '', prenom: p.prenom || '', date_naissance: p.date_naissance?.slice(0,10) || '',
          sexe: p.sexe || 'M', telephone: p.telephone || '',
          num_carte_nationale: p.num_carte_nationale || '', num_carte_chifa: p.num_carte_chifa || '',
          adresse: p.adresse || '', commune: p.commune || '', wilaya: p.wilaya || '',
          fumeur: Boolean(p.fumeur), alcool: Boolean(p.alcool), activite_sportive: Boolean(p.activite_sportive),
          autres_medicaments: p.autres_medicaments || '', autres_facteurs_risque: p.autres_facteurs_risque || ''
        });
      });
    }
  }, [id, isEdit]);

  const set = (field, val) => setForm(prev => ({ ...prev, [field]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.nom || !form.prenom || !form.date_naissance || !form.sexe) {
      return setError('Veuillez remplir tous les champs obligatoires');
    }
    setLoading(true);
    try {
      if (isEdit) {
        await updatePatient(id, form);
        toast.success('Patient modifié avec succès');
      } else {
        const res = await createPatient(form);
        toast.success('Patient créé avec succès');
        navigate(`/patients/${res.data.id}`);
        return;
      }
      navigate(`/patients/${id}`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Erreur lors de la sauvegarde';
      const code = err.response?.data?.code;
      if (code === 'DUPLICATE') {
        const dup = err.response.data.duplicate;
        setError(`Doublon détecté ! Patient existant: ${dup.prenom} ${dup.nom}`);
      } else if (code === 'SIMILAR') {
        const sim = err.response.data.duplicate;
        if (window.confirm(`Patient similaire trouvé: ${sim.prenom} ${sim.nom} (${sim.date_naissance?.slice(0,10)}). Continuer quand même?`)) {
          // Force create by removing carte nationale temporarily not possible in this approach
          setError('Vérifiez que ce n\'est pas un doublon avant de continuer');
        }
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title={isEdit ? 'Modifier Patient' : 'Nouveau Patient'}>
      <form onSubmit={handleSubmit}>
        {error && <div className="alert alert-error">{error}</div>}

        <div className="card">
          <div className="card-header">
            <h2>{isEdit ? 'Modifier le dossier patient' : 'Créer un nouveau patient'}</h2>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>Annuler</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Enregistrement...' : isEdit ? 'Sauvegarder' : 'Créer le Patient'}
              </button>
            </div>
          </div>
          <div className="card-body">
            <div className="tabs">
              <button type="button" className={`tab ${activeTab === 'infos' ? 'active' : ''}`} onClick={() => setActiveTab('infos')}>Informations Personnelles</button>
              <button type="button" className={`tab ${activeTab === 'habitudes' ? 'active' : ''}`} onClick={() => setActiveTab('habitudes')}>Habitudes de Vie</button>
            </div>

            {activeTab === 'infos' && (
              <>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Nom *</label>
                    <input className="form-control" value={form.nom} onChange={e => set('nom', e.target.value)} placeholder="Nom de famille" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Prénom *</label>
                    <input className="form-control" value={form.prenom} onChange={e => set('prenom', e.target.value)} placeholder="Prénom" required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Date de Naissance *</label>
                    <input type="date" className="form-control" value={form.date_naissance} onChange={e => set('date_naissance', e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Sexe *</label>
                    <select className="form-control" value={form.sexe} onChange={e => set('sexe', e.target.value)} required>
                      <option value="M">Masculin</option>
                      <option value="F">Féminin</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Numéro de Carte Nationale</label>
                    <input className="form-control" value={form.num_carte_nationale} onChange={e => set('num_carte_nationale', e.target.value)} placeholder="Ex: 1234567890" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Numéro Carte Chifa</label>
                    <input className="form-control" value={form.num_carte_chifa} onChange={e => set('num_carte_chifa', e.target.value)} placeholder="Ex: 999999999999" />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Téléphone</label>
                  <input className="form-control" value={form.telephone} onChange={e => set('telephone', e.target.value)} placeholder="0X XX XX XX XX" />
                </div>
                <div className="form-group">
                  <label className="form-label">Adresse</label>
                  <textarea className="form-control" rows={2} value={form.adresse} onChange={e => set('adresse', e.target.value)} placeholder="Adresse complète" />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Commune</label>
                    <input className="form-control" value={form.commune} onChange={e => set('commune', e.target.value)} placeholder="Commune" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Wilaya</label>
                    <select className="form-control" value={form.wilaya} onChange={e => set('wilaya', e.target.value)}>
                      <option value="">Sélectionner une wilaya</option>
                      {WILAYAS.map(w => <option key={w} value={w}>{w}</option>)}
                    </select>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'habitudes' && (
              <>
                <p style={{ marginBottom: 20, color: '#64748b', fontSize: 13.5 }}>Ces informations permettent d'analyser les facteurs de risque comportementaux.</p>
                <div className="toggle-group" style={{ marginBottom: 24 }}>
                  <label className="toggle-item">
                    <input type="checkbox" checked={form.fumeur} onChange={e => set('fumeur', e.target.checked)} />
                    <span className="toggle-label">🚬 Fumeur</span>
                  </label>
                  <label className="toggle-item">
                    <input type="checkbox" checked={form.alcool} onChange={e => set('alcool', e.target.checked)} />
                    <span className="toggle-label">🍷 Consommation d'alcool</span>
                  </label>
                  <label className="toggle-item">
                    <input type="checkbox" checked={form.activite_sportive} onChange={e => set('activite_sportive', e.target.checked)} />
                    <span className="toggle-label">🏃 Activité sportive régulière</span>
                  </label>
                </div>
                <div className="form-group">
                  <label className="form-label">Autres médicaments pris</label>
                  <textarea className="form-control" rows={3} value={form.autres_medicaments} onChange={e => set('autres_medicaments', e.target.value)} placeholder="Listez les médicaments en cours..." />
                </div>
                <div className="form-group">
                  <label className="form-label">Autres facteurs de risque</label>
                  <textarea className="form-control" rows={3} value={form.autres_facteurs_risque} onChange={e => set('autres_facteurs_risque', e.target.value)} placeholder="Exposition professionnelle, antécédents familiaux..." />
                </div>
              </>
            )}
          </div>
        </div>
      </form>
    </Layout>
  );
}
