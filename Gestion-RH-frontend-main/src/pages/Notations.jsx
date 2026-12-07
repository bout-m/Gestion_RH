import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";

function Toast({ message, onDone }) {
    useEffect(() => {
        if (!message) return;
        const t = setTimeout(onDone, 3000);
        return () => clearTimeout(t);
    }, [message, onDone]);
    if (!message) return null;
    return (
        <div style={{
            position: "fixed", bottom: 24, right: 24, zIndex: 9999,
            background: "#1e3a5f", color: "white", padding: "12px 20px",
            borderRadius: 10, fontSize: 13, fontWeight: 500,
            boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
        }}>{message}</div>
    );
}

function NotationModal({ notation, employees, onClose, onSaved }) {
    const isEdit = !!notation;
    const [form, setForm] = useState({
        id_employee: notation?.id_employee || "",
        annee:       notation?.annee || new Date().getFullYear(),
        note:        notation?.note || "",
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors]   = useState({});

    const inp = (id) => ({
        border: `1px solid ${errors[id] ? '#dc2626' : '#d1d5db'}`,
        borderRadius: 8, padding: "9px 12px", fontSize: 13,
        width: "100%", outline: "none", boxSizing: "border-box",
    });

    const handleSubmit = async () => {
        const err = {};
        if (!form.id_employee) err.id_employee = "Obligatoire";
        if (!form.annee)       err.annee       = "Obligatoire";
        if (form.note === "")  err.note        = "Obligatoire";
        if (form.note < 0 || form.note > 20) err.note = "Entre 0 et 20";
        if (Object.keys(err).length) { setErrors(err); return; }
        setLoading(true);
        try {
            if (isEdit) {
                await api.put(`/v1/notations/${notation.id}`, { note: form.note });
            } else {
                await api.post("/v1/notations", form);
            }
            onSaved(isEdit ? "Notation modifiée ✓" : "Notation ajoutée ✓");
        } catch (e) {
            alert(e.response?.data?.message || "Erreur serveur");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div onClick={(e) => e.target === e.currentTarget && onClose()} style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)",
            display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
        }}>
            <div style={{ background: "white", borderRadius: 12, padding: 28, width: "100%", maxWidth: 440, boxShadow: "0 20px 60px rgba(0,0,0,0.15)" }}>
                <div style={{ fontSize: 17, fontWeight: 600, color: "#1e3a5f", marginBottom: 20 }}>
                    {isEdit ? " Modifier la notation" : " Ajouter une notation"}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <div>
                        <label style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 5 }}>Employé *</label>
                        <select style={inp("id_employee")} value={form.id_employee}
                            onChange={(e) => setForm(f => ({ ...f, id_employee: e.target.value }))}
                            disabled={isEdit}>
                            <option value="">-- Choisir un employé --</option>
                            {employees.map(e => (
                                <option key={e.id} value={e.id}>{e.fullname} ({e.matricule})</option>
                            ))}
                        </select>
                        {errors.id_employee && <span style={{ fontSize: 11, color: "#dc2626" }}>{errors.id_employee}</span>}
                    </div>
                    <div>
                        <label style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 5 }}>Année *</label>
                        <input type="number" min={2000} max={2099} style={inp("annee")} value={form.annee}
                            onChange={(e) => setForm(f => ({ ...f, annee: e.target.value }))}
                            disabled={isEdit} />
                        {errors.annee && <span style={{ fontSize: 11, color: "#dc2626" }}>{errors.annee}</span>}
                    </div>
                    <div>
                        <label style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 5 }}>Note (sur 20) *</label>
                        <input type="number" min={0} max={20} step={0.25} style={inp("note")} value={form.note}
                            onChange={(e) => setForm(f => ({ ...f, note: e.target.value }))}
                            placeholder="Ex: 17.50" />
                        {errors.note && <span style={{ fontSize: 11, color: "#dc2626" }}>{errors.note}</span>}
                        {/* Barre visuelle */}
                        {form.note !== "" && (
                            <div style={{ marginTop: 8 }}>
                                <div style={{ height: 6, background: "#f3f4f6", borderRadius: 4, overflow: "hidden" }}>
                                    <div style={{
                                        height: "100%", borderRadius: 4,
                                        width: `${(form.note / 20) * 100}%`,
                                        background: form.note >= 16 ? "#16a34a" : form.note >= 12 ? "#d97706" : "#dc2626",
                                        transition: "width 0.3s",
                                    }} />
                                </div>
                                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#9ca3af", marginTop: 3 }}>
                                    <span>0</span>
                                    <span style={{ fontWeight: 500, color: form.note >= 16 ? "#16a34a" : form.note >= 12 ? "#d97706" : "#dc2626" }}>
                                        {form.note >= 16 ? "Excellent" : form.note >= 12 ? "Bien" : "Insuffisant"}
                                    </span>
                                    <span>20</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 24 }}>
                    <button onClick={onClose} style={{ border: "1px solid #d1d5db", background: "white", borderRadius: 8, padding: "9px 18px", fontSize: 13, cursor: "pointer", color: "#374151" }}>Annuler</button>
                    <button onClick={handleSubmit} disabled={loading} style={{ background: "#1e3a5f", color: "white", border: "none", borderRadius: 8, padding: "9px 20px", fontSize: 13, fontWeight: 500, cursor: "pointer", opacity: loading ? 0.7 : 1 }}>
                        {loading ? "Enregistrement..." : isEdit ? "Enregistrer" : "Ajouter"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function Notations() {
    const [notations,  setNotations]  = useState([]);
    const [employees,  setEmployees]  = useState([]);
    const [loading,    setLoading]    = useState(true);
    const [search,     setSearch]     = useState("");
    const [filterAnnee, setFilterAnnee] = useState("");
    const [modal,      setModal]      = useState(null);
    const [toast,      setToast]      = useState("");

    const loadAll = useCallback(async () => {
        setLoading(true);
        try {
            const [n, e] = await Promise.all([api.get("/v1/notations"), api.get("/v1/employees")]);
            setNotations(n.data);
            setEmployees(e.data);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadAll(); }, [loadAll]);

    const annees = [...new Set(notations.map(n => n.annee))].sort((a, b) => b - a);

    const filtered = notations.filter(n => {
        const emp = employees.find(e => e.id === n.id_employee);
        const q   = search.toLowerCase();
        if (q && !emp?.fullname?.toLowerCase().includes(q) &&
                 !emp?.matricule?.toLowerCase().includes(q)) return false;
        if (filterAnnee && String(n.annee) !== filterAnnee) return false;
        return true;
    });

    const stats = {
        total:     notations.length,
        moyenne:   notations.length ? (notations.reduce((s, n) => s + parseFloat(n.note), 0) / notations.length).toFixed(2) : 0,
        excellent: notations.filter(n => n.note >= 16).length,
        insuffisant: notations.filter(n => n.note < 10).length,
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Confirmer la suppression de cette notation ?")) return;
        try {
            await api.delete(`/v1/notations/${id}`);
            setToast("Notation supprimée ✓");
            loadAll();
        } catch {
            alert("Erreur lors de la suppression");
        }
    };

    const btnSm = {
        border: "1px solid #e5e7eb", background: "white",
        borderRadius: 7, padding: "5px 12px",
        fontSize: 12, cursor: "pointer", color: "#374151",
    };

    const getNoteColor = (note) => {
        if (note >= 16) return { bg: "#dcfce7", color: "#16a34a" };
        if (note >= 12) return { bg: "#fef3c7", color: "#d97706" };
        if (note >= 10) return { bg: "#fed7aa", color: "#c2410c" };
        return { bg: "#fee2e2", color: "#dc2626" };
    };

    return (
        <div style={{ padding: 28, background: "#f5f7fa", minHeight: "100vh" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
                <div>
                    <h1 style={{ fontSize: 22, fontWeight: 600, color: "#1e3a5f", margin: 0 }}>
                        Gestion des notations
                    </h1>
                    <p style={{ fontSize: 13, color: "#888", margin: "4px 0 0" }}>
                        Notes annuelles des employés (sur 20)
                    </p>
                </div>
                <button onClick={() => setModal("add")} style={{
                    background: "#1e3a5f", color: "white", border: "none",
                    borderRadius: 9, padding: "10px 20px", fontSize: 14, fontWeight: 500, cursor: "pointer",
                }}>
                    + Ajouter une notation
                </button>
            </div>

            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
                {[
                    { label: "Total notations",  value: stats.total,       color: "#1e3a5f" },
                    { label: "Moyenne générale", value: `${stats.moyenne}/20`, color: "#2563eb" },
                    { label: "Notes ≥ 16",       value: stats.excellent,   color: "#16a34a" },
                    { label: "Notes < 10",       value: stats.insuffisant, color: "#dc2626" },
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
                    value={filterAnnee} onChange={(e) => setFilterAnnee(e.target.value)}>
                    <option value="">Toutes les années</option>
                    {annees.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
                {(search || filterAnnee) && (
                    <button style={{ border: "1px solid #d1d5db", background: "white", borderRadius: 8, padding: "8px 14px", fontSize: 13, cursor: "pointer" }}
                        onClick={() => { setSearch(""); setFilterAnnee(""); }}>
                        Réinitialiser
                    </button>
                )}
            </div>

            {/* Tableau */}
            <div style={{ background: "white", borderRadius: 10, boxShadow: "0 1px 4px rgba(0,0,0,0.06)", overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                    <thead>
                        <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e5e7eb" }}>
                            {["Matricule","Employé","Année","Note","Mention","Barre de progression","Actions"].map(h => (
                                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontWeight: 600, color: "#374151", fontSize: 12 }}>{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={7} style={{ textAlign: "center", padding: 48, color: "#888" }}>Chargement...</td></tr>
                        ) : filtered.length === 0 ? (
                            <tr><td colSpan={7} style={{ textAlign: "center", padding: 48, color: "#888" }}>Aucune notation trouvée</td></tr>
                        ) : filtered.map(n => {
                            const emp       = employees.find(e => e.id === n.id_employee);
                            const noteColor = getNoteColor(parseFloat(n.note));
                            const mention   = n.note >= 18 ? "Très bien" : n.note >= 16 ? "Bien" : n.note >= 12 ? "Assez bien" : n.note >= 10 ? "Passable" : "Insuffisant";

                            return (
                                <tr key={n.id} style={{ borderBottom: "1px solid #f3f4f6" }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"}
                                    onMouseLeave={(e) => e.currentTarget.style.background = "white"}
                                >
                                    <td style={{ padding: "12px 16px", fontWeight: 600, color: "#1e3a5f" }}>{emp?.matricule || "—"}</td>
                                    <td style={{ padding: "12px 16px", fontWeight: 500, color: "#111" }}>{emp?.fullname || "—"}</td>
                                    <td style={{ padding: "12px 16px" }}>
                                        <span style={{ background: "#ede9fe", color: "#6d28d9", padding: "2px 10px", borderRadius: 20, fontSize: 12, fontWeight: 500 }}>
                                            {n.annee}
                                        </span>
                                    </td>
                                    <td style={{ padding: "12px 16px" }}>
                                        <span style={{ background: noteColor.bg, color: noteColor.color, padding: "4px 12px", borderRadius: 20, fontSize: 13, fontWeight: 700 }}>
                                            {parseFloat(n.note).toFixed(2)} / 20
                                        </span>
                                    </td>
                                    <td style={{ padding: "12px 16px", color: noteColor.color, fontWeight: 500 }}>{mention}</td>
                                    <td style={{ padding: "12px 16px", minWidth: 140 }}>
                                        <div style={{ height: 8, background: "#f3f4f6", borderRadius: 4, overflow: "hidden" }}>
                                            <div style={{
                                                height: "100%", borderRadius: 4,
                                                width: `${(n.note / 20) * 100}%`,
                                                background: noteColor.color,
                                            }} />
                                        </div>
                                    </td>
                                    <td style={{ padding: "12px 16px" }}>
                                        <div style={{ display: "flex", gap: 6 }}>
                                            <button style={btnSm} onClick={() => setModal(n)}>Modifier</button>
                                            <button style={{ ...btnSm, color: "#dc2626", border: "1px solid #fca5a5" }} onClick={() => handleDelete(n.id)}>Suppr.</button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {modal && (
                <NotationModal
                    notation={modal === "add" ? null : modal}
                    employees={employees}
                    onClose={() => setModal(null)}
                    onSaved={(msg) => { setModal(null); setToast(msg); loadAll(); }}
                />
            )}

            <Toast message={toast} onDone={() => setToast("")} />
        </div>
    );
}