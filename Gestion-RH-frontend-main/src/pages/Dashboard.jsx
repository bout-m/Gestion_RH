import { useEffect, useState } from 'react';
import api from '../api/axios';
import {
    PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';

const COLORS = ['#1e3a5f','#2563eb','#16a34a','#d97706','#dc2626','#7c3aed','#0891b2'];

export default function Dashboard() {
    const [data, setData]       = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/v1/dashboard')
            .then(res => setData(res.data))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <div style={{ padding: '40px', textAlign: 'center', color: '#ffffff' }}>
            Chargement du tableau de bord...
        </div>
    );

    // Transformer par_age pour Recharts
    const ageData = [
        { tranche: '< 30 ans',  total: data?.par_age?.moins_30 ?? 0 },
        { tranche: '30-40 ans', total: data?.par_age?.['30_40'] ?? 0 },
        { tranche: '40-50 ans', total: data?.par_age?.['40_50'] ?? 0 },
        { tranche: '50-60 ans', total: data?.par_age?.['50_60'] ?? 0 },
        { tranche: '> 60 ans',  total: data?.par_age?.plus_60  ?? 0 },
    ];

    return (
        <div style={{ padding: '28px', background: '#f5f7fa', minHeight: '100vh' }}>

            {/* Titre */}
            <h1 style={{ margin: '0 0 4px', fontSize: '22px', color: '#1e3a5f' }}>
                Tableau de bord
            </h1>
            <p style={{ margin: '0 0 24px', color: '#888', fontSize: '14px' }}>
                Vue d'ensemble — {new Date().toLocaleDateString('fr-FR', { dateStyle: 'long' })}
            </p>

            {/* ── Cartes stats ── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
                {[
                    { label: 'Total employés',         value: data?.stats?.total_employes,         color: '#1e3a5f' },
                    { label: 'Éligibles promotion',    value: data?.stats?.total_eligibles,         color: '#16a34a' },
                    { label: 'Promotions ce mois',     value: data?.stats?.promotions_ce_mois,      color: '#d97706' },
                    { label: 'Promotions cette année', value: data?.stats?.promotions_cette_annee,  color: '#7c3aed' },
                ].map((s, i) => (
                    <div key={i} style={{
                        background: 'white', borderRadius: '10px', padding: '20px',
                        borderLeft: `4px solid ${s.color}`,
                        boxShadow: '0 1px 4px rgba(0,0,0,0.06)'
                    }}>
                        <div style={{ fontSize: '32px', fontWeight: '700', color: s.color }}>{s.value ?? 0}</div>
                        <div style={{ fontSize: '13px', color: '#666', marginTop: '4px' }}>{s.label}</div>
                    </div>
                ))}
            </div>

            {/* ── Graphiques ligne 1 ── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '24px' }}>

                {/* Répartition par Cadre */}
                <div style={{ background: 'white', borderRadius: '10px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                    <h3 style={{ margin: '0 0 16px', fontSize: '14px', color: '#1e3a5f' }}>
                        Répartition par Cadre
                    </h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie data={data?.par_cadre ?? []} dataKey="total" nameKey="cadre" cx="50%" cy="50%" outerRadius={70}>
                                {(data?.par_cadre ?? []).map((_, i) => (
                                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(v, n) => [v, n]} />
                            <Legend formatter={(v) => <span style={{ fontSize: '12px' }}>{v}</span>} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Répartition par Sexe */}
                <div style={{ background: 'white', borderRadius: '10px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                    <h3 style={{ margin: '0 0 16px', fontSize: '14px', color: '#1e3a5f' }}>
                        Répartition par Sexe
                    </h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie data={data?.par_sexe ?? []} dataKey="total" nameKey="sexe" cx="50%" cy="50%" outerRadius={70} label={({ sexe, percent }) => `${sexe} ${(percent * 100).toFixed(0)}%`}>
                                <Cell fill="#2563eb" />
                                <Cell fill="#ec4899" />
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Répartition par tranche d'âge */}
                <div style={{ background: 'white', borderRadius: '10px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                    <h3 style={{ margin: '0 0 16px', fontSize: '14px', color: '#1e3a5f' }}>
                        Tranches d'âge
                    </h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={ageData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="tranche" tick={{ fontSize: 10 }} />
                            <YAxis tick={{ fontSize: 10 }} />
                            <Tooltip />
                            <Bar dataKey="total" fill="#1e3a5f" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* ── Graphiques ligne 2 ── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>

                {/* Employés par Service */}
                <div style={{ background: 'white', borderRadius: '10px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                    <h3 style={{ margin: '0 0 16px', fontSize: '14px', color: '#1e3a5f' }}>
                        Employés par Service
                    </h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={data?.par_service ?? []} layout="vertical" margin={{ left: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis type="number" tick={{ fontSize: 11 }} />
                            <YAxis dataKey="service" type="category" tick={{ fontSize: 11 }} width={100} />
                            <Tooltip />
                            <Bar dataKey="total" name="Total" fill="#2563eb" radius={[0, 4, 4, 0]} />
                            <Bar dataKey="eligibles" name="Éligibles" fill="#16a34a" radius={[0, 4, 4, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Répartition budgétaire */}
                <div style={{ background: 'white', borderRadius: '10px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                    <h3 style={{ margin: '0 0 16px', fontSize: '14px', color: '#1e3a5f' }}>
                        Répartition Budgétaire
                    </h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <PieChart>
                            <Pie data={data?.par_budget ?? []} dataKey="total" nameKey="budget" cx="50%" cy="50%" outerRadius={80} innerRadius={40}>
                                {(data?.par_budget ?? []).map((_, i) => (
                                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend formatter={(v) => <span style={{ fontSize: '12px' }}>{v}</span>} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* ── Retraite dans 5 ans ── */}
            <div style={{ background: 'white', borderRadius: '10px', padding: '24px', marginBottom: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                <h2 style={{ margin: '0 0 16px', fontSize: '16px', color: '#dc2626' }}>
                    Départs à la retraite dans les 5 prochaines années : {data?.retraite_dans_5ans?.length ?? 0}
                </h2>
                {data?.retraite_dans_5ans?.length === 0 ? (
                    <p style={{ color: '#999', fontSize: '14px' }}>Aucun départ prévu dans les 5 ans.</p>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                        <thead>
                            <tr style={{ background: '#fef2f2' }}>
                                {['Matricule','Nom','Âge actuel','Date retraite','Années restantes','Grade','Service'].map(h => (
                                    <th key={h} style={{ padding: '10px 12px', textAlign: 'left', color: '#374151', fontWeight: '600', borderBottom: '1px solid #fecaca' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {data.retraite_dans_5ans.map(emp => (
                                <tr key={emp.id} style={{ borderBottom: '1px solid #fef2f2' }}>
                                    <td style={{ padding: '10px 12px', fontWeight: '500', color: '#dc2626' }}>{emp.matricule}</td>
                                    <td style={{ padding: '10px 12px' }}>{emp.fullname}</td>
                                    <td style={{ padding: '10px 12px', textAlign: 'center' }}>{emp.age_actuel} ans</td>
                                    <td style={{ padding: '10px 12px' }}>{emp.date_retraite}</td>
                                    <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                                        <span style={{ background: '#fee2e2', color: '#dc2626', padding: '2px 8px', borderRadius: '20px', fontWeight: '500' }}>
                                            {emp.annees_restantes} ans
                                        </span>
                                    </td>
                                    <td style={{ padding: '10px 12px' }}>{emp.grade}</td>
                                    <td style={{ padding: '10px 12px', color: '#666' }}>{emp.service}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* ── Éligibles ── */}
            <div style={{ background: 'white', borderRadius: '10px', padding: '24px', marginBottom: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                <h2 style={{ margin: '0 0 16px', fontSize: '16px', color: '#16a34a' }}>
                    Employés éligibles à l'avancement : {data?.eligibles?.length ?? 0}
                </h2>
                {data?.eligibles?.length === 0 ? (
                    <p style={{ color: '#999', fontSize: '14px' }}>Aucun employé éligible pour le moment.</p>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                        <thead>
                            <tr style={{ background: '#f0fdf4' }}>
                                {['Matricule','Nom','Grade','Échelon','Note','Mois écoulés','Durée requise','Service'].map(h => (
                                    <th key={h} style={{ padding: '10px 12px', textAlign: 'left', color: '#374151', fontWeight: '600', borderBottom: '1px solid #bbf7d0' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {data.eligibles.map(emp => (
                                <tr key={emp.id} style={{ borderBottom: '1px solid #f0fdf4' }}>
                                    <td style={{ padding: '10px 12px', color: '#16a34a', fontWeight: '500' }}>{emp.matricule}</td>
                                    <td style={{ padding: '10px 12px' }}>{emp.fullname}</td>
                                    <td style={{ padding: '10px 12px' }}>{emp.grade}</td>
                                    <td style={{ padding: '10px 12px', textAlign: 'center' }}>{emp.echelon_actuel}</td>
                                    <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                                        <span style={{ background: '#dcfce7', color: '#16a34a', padding: '2px 8px', borderRadius: '20px', fontWeight: '500' }}>
                                            {emp.derniere_note}/20
                                        </span>
                                    </td>
                                    <td style={{ padding: '10px 12px', textAlign: 'center' }}>{emp.mois_ecoule} mois</td>
                                    <td style={{ padding: '10px 12px', textAlign: 'center' }}>{emp.duree_requise} mois</td>
                                    <td style={{ padding: '10px 12px', color: '#666' }}>{emp.service}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* ── Bientôt éligibles ── */}
            {data?.bientot_eligibles?.length > 0 && (
                <div style={{ background: 'white', borderRadius: '10px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                    <h2 style={{ margin: '0 0 16px', fontSize: '16px', color: '#d97706' }}>
                        Bientôt éligibles — moins de 3 mois : {data.bientot_eligibles.length}
                    </h2>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                        <thead>
                            <tr style={{ background: '#fffbeb' }}>
                                {['Matricule','Nom','Grade','Échelon','Mois restants'].map(h => (
                                    <th key={h} style={{ padding: '10px 12px', textAlign: 'left', color: '#374151', fontWeight: '600', borderBottom: '1px solid #fde68a' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {data.bientot_eligibles.map(emp => (
                                <tr key={emp.id} style={{ borderBottom: '1px solid #fef9c3' }}>
                                    <td style={{ padding: '10px 12px', fontWeight: '500' }}>{emp.matricule}</td>
                                    <td style={{ padding: '10px 12px' }}>{emp.fullname}</td>
                                    <td style={{ padding: '10px 12px' }}>{emp.grade}</td>
                                    <td style={{ padding: '10px 12px', textAlign: 'center' }}>{emp.echelon_actuel}</td>
                                    <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                                        <span style={{ background: '#fef3c7', color: '#d97706', padding: '2px 8px', borderRadius: '20px', fontWeight: '500' }}>
                                            {emp.mois_restants} mois
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}