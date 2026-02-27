import React, { useState, useEffect } from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import Layout from '../components/Layout';
import { getDashboardStats } from '../utils/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Title, Tooltip, Legend);

export default function Statistiques() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats().then(r => setStats(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout title="Statistiques Épidémiologiques"><div className="loading-center"><div className="spinner" /></div></Layout>;

  const chartOpts = {
    responsive: true,
    plugins: { legend: { position: 'bottom', labels: { font: { family: 'Sora', size: 12 }, padding: 16 } } },
    scales: { x: { grid: { display: false } }, y: { grid: { color: '#f1f5f9' }, beginAtZero: true } }
  };

  return (
    <Layout title="Statistiques Épidémiologiques">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>Analyse Épidémiologique</h2>
        <p style={{ color: '#64748b', fontSize: 13.5 }}>Tableau de bord des indicateurs de santé publique</p>
      </div>

      {/* Totals */}
      <div className="stat-grid" style={{ marginBottom: 32 }}>
        <div className="stat-card blue">
          <div className="stat-value">{stats?.totaux?.patients || 0}</div>
          <div className="stat-label">Patients enregistrés</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-value">{stats?.totaux?.cas || 0}</div>
          <div className="stat-label">Cas diagnostiqués</div>
        </div>
        <div className="stat-card orange">
          <div className="stat-value">{stats?.totaux?.enTraitement || 0}</div>
          <div className="stat-label">En traitement actif</div>
        </div>
        <div className="stat-card green">
          <div className="stat-value">{stats?.totaux?.gueris || 0}</div>
          <div className="stat-label">Guérisons</div>
        </div>
        <div className="stat-card red">
          <div className="stat-value">{stats?.totaux?.decedes || 0}</div>
          <div className="stat-label">Décès</div>
        </div>
        <div className="stat-card gray">
          <div className="stat-value">
            {stats?.totaux?.cas && stats?.totaux?.gueris 
              ? `${((stats.totaux.gueris / stats.totaux.cas) * 100).toFixed(1)}%` 
              : '0%'}
          </div>
          <div className="stat-label">Taux de guérison</div>
        </div>
      </div>

      <div className="charts-grid">
        {/* Monthly trend */}
        {stats?.parMois?.length > 0 && (
          <div className="chart-card" style={{ gridColumn: '1 / -1' }}>
            <div className="chart-title">📈 Incidence mensuelle — 12 derniers mois</div>
            <Line data={{
              labels: stats.parMois.map(d => d.mois),
              datasets: [{
                label: 'Nouveaux cas',
                data: stats.parMois.map(d => d.count),
                borderColor: '#0f4c81',
                backgroundColor: 'rgba(15,76,129,0.08)',
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointBackgroundColor: '#0f4c81'
              }]
            }} options={{ ...chartOpts, plugins: { legend: { display: false } } }} />
          </div>
        )}

        {/* By type */}
        {stats?.parType?.length > 0 && (
          <div className="chart-card">
            <div className="chart-title">🔬 Répartition par type</div>
            <Doughnut data={{
              labels: stats.parType.map(d => d.type_cancer),
              datasets: [{ data: stats.parType.map(d => d.count), backgroundColor: ['#0f4c81', '#e63946'], borderWidth: 0 }]
            }} options={{ plugins: { legend: { position: 'bottom' } }, cutout: '60%' }} />
          </div>
        )}

        {/* By sex */}
        {stats?.parSexe?.length > 0 && (
          <div className="chart-card">
            <div className="chart-title">⚧ Répartition par sexe</div>
            <Doughnut data={{
              labels: stats.parSexe.map(d => d.sexe === 'M' ? '♂ Masculin' : '♀ Féminin'),
              datasets: [{ data: stats.parSexe.map(d => d.count), backgroundColor: ['#1a6bb5', '#e63946'], borderWidth: 0 }]
            }} options={{ plugins: { legend: { position: 'bottom' } }, cutout: '60%' }} />
          </div>
        )}

        {/* By age */}
        {stats?.parAge?.length > 0 && (
          <div className="chart-card">
            <div className="chart-title">📊 Répartition par tranche d'âge</div>
            <Bar data={{
              labels: stats.parAge.map(d => d.tranche_age),
              datasets: [{ label: 'Cas', data: stats.parAge.map(d => d.count), backgroundColor: '#7c3aed', borderRadius: 8 }]
            }} options={chartOpts} />
          </div>
        )}

        {/* By wilaya */}
        {stats?.parWilaya?.length > 0 && (
          <div className="chart-card">
            <div className="chart-title">📍 Top wilayas</div>
            <Bar data={{
              labels: stats.parWilaya.slice(0, 10).map(d => d.wilaya),
              datasets: [{ label: 'Cas', data: stats.parWilaya.slice(0, 10).map(d => d.count), backgroundColor: '#0f4c81', borderRadius: 6 }]
            }} options={{ ...chartOpts, indexAxis: 'y' }} />
          </div>
        )}

        {/* By etat */}
        {stats?.parEtat?.length > 0 && (
          <div className="chart-card">
            <div className="chart-title">🎯 État du Cancer</div>
            <Doughnut data={{
              labels: stats.parEtat.map(d => d.etat),
              datasets: [{ data: stats.parEtat.map(d => d.count), backgroundColor: ['#7c3aed', '#e63946'], borderWidth: 0 }]
            }} options={{ plugins: { legend: { position: 'bottom' } }, cutout: '60%' }} />
          </div>
        )}

        {/* Top sous-types */}
        {stats?.parSousType?.length > 0 && (
          <div className="chart-card" style={{ gridColumn: '1 / -1' }}>
            <div className="chart-title">🏥 Top 10 Sous-types de Cancer</div>
            <Bar data={{
              labels: stats.parSousType.map(d => d.label?.slice(0, 30) || 'Non spécifié'),
              datasets: [{ label: 'Cas', data: stats.parSousType.map(d => d.count), backgroundColor: '#e63946', borderRadius: 6 }]
            }} options={{ ...chartOpts, indexAxis: 'y', plugins: { ...chartOpts.plugins, legend: { display: false } } }} />
          </div>
        )}
      </div>
    </Layout>
  );
}
