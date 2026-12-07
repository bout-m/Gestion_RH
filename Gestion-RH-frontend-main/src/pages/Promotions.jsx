import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";

export default function Promotions() {
    const [promotions, setPromotions] = useState([]);
    const [loading,    setLoading]    = useState(true);
    const [search,     setSearch]     = useState("");
    const [filterType, setFilterType] = useState("");
    const [filterAnnee, setFilterAnnee] = useState("");

    const loadAll = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get("/v1/promotions");
            setPromotions(res.data);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadAll(); }, [loadAll]);

    const annees = [...new Set(promotions.map(p => new Date(p.date_effet).getFullYear()))].sort((a, b) => b - a);

    const filtered = promotions.filter(p => {
        const q = search.toLowerCase();
        if (q && !p.employee?.fullname?.toLowerCase().includes(q) &&
                 !p.employee?.matricule?.toLowerCase().includes(q)) return false;
        if (filterType  && p.type_promotion !== filterType) return false;
        if (filterAnnee && String(new Date(p.date_effet).getFullYear()) !== filterAnnee) return false;
        return true;
    });

    const stats = {
        total:   promotions.length,
        echelon: promotions.filter(p => p.type_promotion === "Echelon").length,
        grade:   promotions.filter(p => p.type_promotion === "Grade").length,
        ce_mois: promotions.filter(p => {
            const d = new Date(p.date_effet);
            return d.getMonth() === new Date().getMonth() && d.getFullYear() === new Date().getFullYear();
        }).length,
    };

    return (
        <div style={{ padding: 28, background: "#f5f7fa", minHeight: "100vh" }}>
            <div style={{ marginBottom: 20 }}>
                <h1 style={{ fontSize: 22, fontWeight: 600, color: "#1e3a5f", margin: 0 }}>
                    Historique des promotions
                </h1>
                <p style={{ fontSize: 13, color: "#888", margin: "4px 0 0" }}>
                    Toutes les promotions validées
                </p>
            </div>

            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
                {[
                    { label: "Total promotions",    value: stats.total,   color: "#1e3a5f" },
                    { label: "Avancements échelon", value: stats.echelon, color: "#2563eb" },
                    { label: "Promotions de grade", value: stats.grade,   color: "#7c3aed" },
                    { label: "Ce mois",             value: stats.ce_mois, color: "#16a34a" },
                ].map((s, i) => (
                    <div key={i} style={{ background: "white", borderRadius: 10, padding: "18px 20px", borderLeft: `4px solid ${s.color}`, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
                        <div style={{ fontSize: 28, fontWeight: 700, color: s.color }}>{s.value}</div>
                        <div style={{ fontSize: 13, color: "#666", marginTop: 4 }}>{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Filtres */}
            <div style={{ background: "white", borderRadius: 10, padding: "16px 20px", marginBottom: 16, boxShadow: "0 1px 4px rgba(0,0,0,0.06)", display: "flex", gap: 10, flexWrap: "wrap" }}>
                <input
                    style={{ border: "1px solid #d1d5db", borderRadius: 8, padding: "8px 12px", fontSize: 13, flex: 1, minWidth: 200, outline: "none" }}
                    placeholder="Rechercher par nom ou matricule..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select style={{ border: "1px solid #d1d5db", borderRadius: 8, padding: "8px 12px", fontSize: 13, outline: "none" }}
                    value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                    <option value="">Tous les types</option>
                    <option value="Echelon">Avancement échelon</option>
                    <option value="Grade">Promotion de grade</option>
                </select>
                <select style={{ border: "1px solid #d1d5db", borderRadius: 8, padding: "8px 12px", fontSize: 13, outline: "none" }}
                    value={filterAnnee} onChange={(e) => setFilterAnnee(e.target.value)}>
                    <option value="">Toutes les années</option>
                    {annees.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
                {(search || filterType || filterAnnee) && (
                    <button style={{ border: "1px solid #d1d5db", background: "white", borderRadius: 8, padding: "8px 14px", fontSize: 13, cursor: "pointer" }}
                        onClick={() => { setSearch(""); setFilterType(""); setFilterAnnee(""); }}>
                        Réinitialiser
                    </button>
                )}
            </div>

            {/* Tableau */}
            <div style={{ background: "white", borderRadius: 10, boxShadow: "0 1px 4px rgba(0,0,0,0.06)", overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                    <thead>
                        <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e5e7eb" }}>
                            {["Date","Employé","Type","Ancien échelon","Nouveau échelon","Ancien grade","Nouveau grade","Observations"].map(h => (
                                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontWeight: 600, color: "#374151", fontSize: 12, whiteSpace: "nowrap" }}>{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={8} style={{ textAlign: "center", padding: 48, color: "#888" }}>Chargement...</td></tr>
                        ) : filtered.length === 0 ? (
                            <tr><td colSpan={8} style={{ textAlign: "center", padding: 48, color: "#888" }}>Aucune promotion trouvée</td></tr>
                        ) : filtered.map(p => (
                            <tr key={p.id} style={{ borderBottom: "1px solid #f3f4f6" }}
                                onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"}
                                onMouseLeave={(e) => e.currentTarget.style.background = "white"}
                            >
                                <td style={{ padding: "12px 16px", color: "#374151", whiteSpace: "nowrap" }}>
                                    {new Date(p.date_effet).toLocaleDateString("fr-FR")}
                                </td>
                                <td style={{ padding: "12px 16px" }}>
                                    <div style={{ fontWeight: 500, color: "#111" }}>{p.employee?.fullname || "—"}</div>
                                    <div style={{ fontSize: 11, color: "#9ca3af" }}>{p.employee?.matricule}</div>
                                </td>
                                <td style={{ padding: "12px 16px" }}>
                                    <span style={{
                                        padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 500,
                                        background: p.type_promotion === "Grade" ? "#ede9fe" : "#dbeafe",
                                        color:      p.type_promotion === "Grade" ? "#6d28d9"  : "#1d4ed8",
                                    }}>
                                        {p.type_promotion === "Grade" ? "Promotion grade" : "Avancement échelon"}
                                    </span>
                                </td>
                                <td style={{ padding: "12px 16px", textAlign: "center", color: "#6b7280" }}>{p.ancien_echelon ?? "—"}</td>
                                <td style={{ padding: "12px 16px", textAlign: "center" }}>
                                    <span style={{ background: "#dcfce7", color: "#16a34a", padding: "2px 8px", borderRadius: 20, fontWeight: 600, fontSize: 12 }}>
                                        {p.nouveau_echelon ?? "—"}
                                    </span>
                                </td>
                                <td style={{ padding: "12px 16px", color: "#6b7280", maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                    {p.ancien_grade?.intitule_grade || "—"}
                                </td>
                                <td style={{ padding: "12px 16px", color: "#374151", fontWeight: 500, maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                    {p.nouveau_grade?.intitule_grade || "—"}
                                </td>
                                <td style={{ padding: "12px 16px", color: "#9ca3af", fontSize: 12, maxWidth: 150, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                    {p.observations || "—"}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}