import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement,
  LineElement, ArcElement, Title, Tooltip, Legend
} from 'chart.js';
import Layout from '../components/Layout';
import { getDashboardStats } from '../utils/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Title, Tooltip, Legend);

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats().then(r => setStats(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout title="Tableau de Bord"><div className="loading-center"><div className="spinner" /></div></Layout>;

  const t = stats?.totaux || {};

  const chartOptions = {
    responsive: true,
    plugins: { legend: { position: 'bottom', labels: { font: { family: 'Sora', size: 12 } } } },
    scales: { x: { grid: { display: false } }, y: { grid: { color: '#f1f5f9' } } }
  };

  return (
    <Layout title="Tableau de Bord">
      {/* Stat cards */}
      <div className="stat-grid">
        <StatCard color="blue" value={t.patients || 0} label="Total Patients" icon="👥" />
        <StatCard color="purple" value={t.cas || 0} label="Cas de Cancer" icon="🔬" />
        <StatCard color="orange" value={t.enTraitement || 0} label="En Traitement" icon="💊" />
        <StatCard color="green" value={t.gueris || 0} label="Guéris" icon="✅" />
        <StatCard color="red" value={t.decedes || 0} label="Décédés" icon="⚠️" />
        <StatCard color="gray" value={t.nouveauxMois || 0} label="Nouveaux ce mois" icon="📅" />
      </div>

      {/* Quick links */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        <Link to="/patients/nouveau" className="btn btn-primary">+ Nouveau Patient</Link>
        <Link to="/cas-cancer/nouveau" className="btn btn-outline">+ Nouveau Cas</Link>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        {stats?.parMois?.length > 0 && (
          <div className="chart-card" style={{ gridColumn: '1 / -1' }}>
            <div className="chart-title">Évolution mensuelle des cas (12 derniers mois)</div>
            <Line data={{
              labels: stats.parMois.map(d => d.mois),
              datasets: [{
                label: 'Nouveaux cas',
                data: stats.parMois.map(d => d.count),
                borderColor: '#0f4c81',
                backgroundColor: 'rgba(15,76,129,0.1)',
                fill: true,
                tension: 0.4
              }]
            }} options={{ ...chartOptions, plugins: { ...chartOptions.plugins, legend: { display: false } } }} />
          </div>
        )}

        {stats?.parType?.length > 0 && (
          <div className="chart-card">
            <div className="chart-title">Répartition par type de cancer</div>
            <Doughnut data={{
              labels: stats.parType.map(d => d.type_cancer),
              datasets: [{
                data: stats.parType.map(d => d.count),
                backgroundColor: ['#0f4c81', '#e63946'],
              }]
            }} options={{ plugins: { legend: { position: 'bottom' } } }} />
          </div>
        )}

        {stats?.parSexe?.length > 0 && (
          <div className="chart-card">
            <div className="chart-title">Répartition par sexe</div>
            <Doughnut data={{
              labels: stats.parSexe.map(d => d.sexe === 'M' ? 'Masculin' : 'Féminin'),
              datasets: [{
                data: stats.parSexe.map(d => d.count),
                backgroundColor: ['#1a6bb5', '#e63946'],
              }]
            }} options={{ plugins: { legend: { position: 'bottom' } } }} />
          </div>
        )}

        {stats?.parAge?.length > 0 && (
          <div className="chart-card">
            <div className="chart-title">Répartition par tranche d'âge</div>
            <Bar data={{
              labels: stats.parAge.map(d => d.tranche_age),
              datasets: [{
                label: 'Cas',
                data: stats.parAge.map(d => d.count),
                backgroundColor: '#0f4c81',
                borderRadius: 6
              }]
            }} options={chartOptions} />
          </div>
        )}

        {stats?.parSousType?.length > 0 && (
          <div className="chart-card">
            <div className="chart-title">Top sous-types de cancer</div>
            <Bar data={{
              labels: stats.parSousType.map(d => d.label?.slice(0, 20) || 'N/A'),
              datasets: [{
                label: 'Cas',
                data: stats.parSousType.map(d => d.count),
                backgroundColor: '#e63946',
                borderRadius: 6
              }]
            }} options={{ ...chartOptions, indexAxis: 'y' }} />
          </div>
        )}

        {stats?.parWilaya?.length > 0 && (
          <div className="chart-card">
            <div className="chart-title">Cas par wilaya (Top 10)</div>
            <Bar data={{
              labels: stats.parWilaya.slice(0, 10).map(d => d.wilaya),
              datasets: [{
                label: 'Cas',
                data: stats.parWilaya.slice(0, 10).map(d => d.count),
                backgroundColor: '#7c3aed',
                borderRadius: 6
              }]
            }} options={{ ...chartOptions, indexAxis: 'y' }} />
          </div>
        )}
      </div>
    </Layout>
  );
}

function StatCard({ color, value, label, icon }) {
  return (
    <div className={`stat-card ${color}`}>
      <div className="stat-value">{value.toLocaleString()}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-icon" style={{ fontSize: 36, position: 'absolute', top: 12, right: 12, opacity: 0.15 }}>{icon}</div>
    </div>
  );
}
