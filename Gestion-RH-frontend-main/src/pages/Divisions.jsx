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

function DivisionModal({ division, onClose, onSaved }) {
    const isEdit = !!division;
    const [form, setForm]     = useState({ nom_division: division?.nom_division || "", abreviation: division?.abreviation || "" });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors]   = useState({});

    const inp = (id) => ({
        border: `1px solid ${errors[id] ? '#dc2626' : '#d1d5db'}`,
        borderRadius: 8, padding: "9px 12px", fontSize: 13,
        width: "100%", outline: "none", boxSizing: "border-box",
    });

    const handleSubmit = async () => {
        if (!form.nom_division) { setErrors({ nom_division: "Obligatoire" }); return; }
        setLoading(true);
        try {
            if (isEdit) {
                await api.put(`/v1/divisions/${division.id}`, form);
            } else {
                await api.post("/v1/divisions", form);
            }
            onSaved(isEdit ? "Division modifiée ✓" : "Division ajoutée ✓");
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
            <div style={{ background: "white", borderRadius: 12, padding: 28, width: "100%", maxWidth: 420, boxShadow: "0 20px 60px rgba(0,0,0,0.15)" }}>
                <div style={{ fontSize: 17, fontWeight: 600, color: "#1e3a5f", marginBottom: 20 }}>
                    {isEdit ? " Modifier la division" : " Ajouter une division"}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <div>
                        <label style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 5 }}>Nom de la division *</label>
                        <input style={inp("nom_division")} value={form.nom_division}
                            onChange={(e) => setForm(f => ({ ...f, nom_division: e.target.value }))}
                            placeholder="Direction des Ressources Humaines" />
                        {errors.nom_division && <span style={{ fontSize: 11, color: "#dc2626" }}>{errors.nom_division}</span>}
                    </div>
                    <div>
                        <label style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 5 }}>Abréviation</label>
                        <input style={inp("abreviation")} value={form.abreviation}
                            onChange={(e) => setForm(f => ({ ...f, abreviation: e.target.value }))}
                            placeholder="DRH" />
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

function ServiceModal({ service, divisions, onClose, onSaved }) {
    const isEdit = !!service;
    const [form, setForm]     = useState({ nom_service: service?.nom_service || "", abreviation: service?.abreviation || "", id_division: service?.id_division || "" });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors]   = useState({});

    const inp = (id) => ({
        border: `1px solid ${errors[id] ? '#dc2626' : '#d1d5db'}`,
        borderRadius: 8, padding: "9px 12px", fontSize: 13,
        width: "100%", outline: "none", boxSizing: "border-box",
    });

    const handleSubmit = async () => {
        const err = {};
        if (!form.nom_service) err.nom_service = "Obligatoire";
        if (!form.id_division) err.id_division = "Obligatoire";
        if (Object.keys(err).length) { setErrors(err); return; }
        setLoading(true);
        try {
            if (isEdit) {
                await api.put(`/v1/services/${service.id}`, form);
            } else {
                await api.post("/v1/services", form);
            }
            onSaved(isEdit ? "Service modifié ✓" : "Service ajouté ✓");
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
            <div style={{ background: "white", borderRadius: 12, padding: 28, width: "100%", maxWidth: 420, boxShadow: "0 20px 60px rgba(0,0,0,0.15)" }}>
                <div style={{ fontSize: 17, fontWeight: 600, color: "#1e3a5f", marginBottom: 20 }}>
                    {isEdit ? " Modifier le service" : " Ajouter un service"}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <div>
                        <label style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 5 }}>Division *</label>
                        <select style={inp("id_division")} value={form.id_division}
                            onChange={(e) => setForm(f => ({ ...f, id_division: e.target.value }))}>
                            <option value="">-- Choisir une division --</option>
                            {divisions.map(d => <option key={d.id} value={d.id}>{d.nom_division}</option>)}
                        </select>
                        {errors.id_division && <span style={{ fontSize: 11, color: "#dc2626" }}>{errors.id_division}</span>}
                    </div>
                    <div>
                        <label style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 5 }}>Nom du service *</label>
                        <input style={inp("nom_service")} value={form.nom_service}
                            onChange={(e) => setForm(f => ({ ...f, nom_service: e.target.value }))}
                            placeholder="Service du Personnel" />
                        {errors.nom_service && <span style={{ fontSize: 11, color: "#dc2626" }}>{errors.nom_service}</span>}
                    </div>
                    <div>
                        <label style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 5 }}>Abréviation</label>
                        <input style={inp("abreviation")} value={form.abreviation}
                            onChange={(e) => setForm(f => ({ ...f, abreviation: e.target.value }))}
                            placeholder="SP" />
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

export default function Divisions() {
    const [divisions, setDivisions] = useState([]);
    const [services, setServices]   = useState([]);
    const [loading, setLoading]     = useState(true);
    const [tab, setTab]             = useState("divisions");
    const [modal, setModal]         = useState(null);
    const [toast, setToast]         = useState("");

    const loadAll = useCallback(async () => {
        setLoading(true);
        try {
            const [d, s] = await Promise.all([api.get("/v1/divisions"), api.get("/v1/services")]);
            setDivisions(d.data);
            setServices(s.data);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadAll(); }, [loadAll]);

    const handleDelete = async (type, id) => {
        if (!window.confirm("Confirmer la suppression ?")) return;
        try {
            await api.delete(`/v1/${type}/${id}`);
            setToast("Supprimé avec succès ✓");
            loadAll();
        } catch {
            alert("Impossible de supprimer — des données sont liées.");
        }
    };

    const btnSm = {
        border: "1px solid #e5e7eb", background: "white",
        borderRadius: 7, padding: "5px 12px",
        fontSize: 12, cursor: "pointer", color: "#374151",
    };

    const Tab = ({ id, label, count }) => (
        <button onClick={() => setTab(id)} style={{
            padding: "10px 20px", fontSize: 14, cursor: "pointer", fontWeight: tab === id ? 600 : 400,
            border: "none", background: "transparent",
            color: tab === id ? "#1e3a5f" : "#6b7280",
            borderBottom: tab === id ? "2px solid #1e3a5f" : "2px solid transparent",
        }}>
            {label} <span style={{ fontSize: 12, background: "#f3f4f6", borderRadius: 20, padding: "2px 7px", marginLeft: 4 }}>{count}</span>
        </button>
    );

    return (
        <div style={{ padding: 28, background: "#f5f7fa", minHeight: "100vh" }}>
            <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: 22, fontWeight: 600, color: "#1e3a5f", margin: 0 }}>
                    Divisions & Services
                </h1>
                <p style={{ fontSize: 13, color: "#888", margin: "4px 0 0" }}>
                    Gestion de la structure organisationnelle
                </p>
            </div>

            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24, maxWidth: 500 }}>
                {[
                    { label: "Total divisions", value: divisions.length, color: "#1e3a5f" },
                    { label: "Total services",  value: services.length,  color: "#2563eb" },
                ].map((s, i) => (
                    <div key={i} style={{ background: "white", borderRadius: 10, padding: "18px 20px", borderLeft: `4px solid ${s.color}`, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
                        <div style={{ fontSize: 28, fontWeight: 700, color: s.color }}>{s.value}</div>
                        <div style={{ fontSize: 13, color: "#666", marginTop: 4 }}>{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Tabs */}
            <div style={{ background: "white", borderRadius: 10, boxShadow: "0 1px 4px rgba(0,0,0,0.06)", overflow: "hidden" }}>
                <div style={{ borderBottom: "1px solid #e5e7eb", padding: "0 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex" }}>
                        <Tab id="divisions" label="Divisions" count={divisions.length} />
                        <Tab id="services"  label="Services"  count={services.length} />
                    </div>
                    <button onClick={() => setModal({ type: tab })} style={{
                        background: "#1e3a5f", color: "white", border: "none",
                        borderRadius: 8, padding: "8px 16px", fontSize: 13,
                        fontWeight: 500, cursor: "pointer", margin: "8px 0",
                    }}>
                        + Ajouter {tab === "divisions" ? "une division" : "un service"}
                    </button>
                </div>

                <div style={{ padding: 20 }}>
                    {loading ? (
                        <div style={{ textAlign: "center", padding: 40, color: "#888" }}>Chargement...</div>
                    ) : tab === "divisions" ? (
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                            <thead>
                                <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e5e7eb" }}>
                                    {["ID","Nom de la division","Abréviation","Services","Actions"].map(h => (
                                        <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontWeight: 600, color: "#374151", fontSize: 12 }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {divisions.map(div => (
                                    <tr key={div.id} style={{ borderBottom: "1px solid #f3f4f6" }}
                                        onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"}
                                        onMouseLeave={(e) => e.currentTarget.style.background = "white"}
                                    >
                                        <td style={{ padding: "12px 14px", color: "#9ca3af", fontWeight: 500 }}>#{div.id}</td>
                                        <td style={{ padding: "12px 14px", fontWeight: 500, color: "#111" }}>{div.nom_division}</td>
                                        <td style={{ padding: "12px 14px" }}>
                                            <span style={{ background: "#dbeafe", color: "#1d4ed8", padding: "2px 10px", borderRadius: 20, fontSize: 12, fontWeight: 500 }}>
                                                {div.abreviation || "—"}
                                            </span>
                                        </td>
                                        <td style={{ padding: "12px 14px" }}>
                                            <span style={{ background: "#f3f4f6", color: "#374151", padding: "2px 10px", borderRadius: 20, fontSize: 12 }}>
                                                {services.filter(s => s.id_division === div.id).length} service(s)
                                            </span>
                                        </td>
                                        <td style={{ padding: "12px 14px" }}>
                                            <div style={{ display: "flex", gap: 6 }}>
                                                <button style={btnSm} onClick={() => setModal({ type: "divisions", data: div })}>Modifier</button>
                                                <button style={{ ...btnSm, color: "#dc2626", border: "1px solid #fca5a5" }} onClick={() => handleDelete("divisions", div.id)}>Suppr.</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                            <thead>
                                <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e5e7eb" }}>
                                    {["ID","Nom du service","Abréviation","Division","Actions"].map(h => (
                                        <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontWeight: 600, color: "#374151", fontSize: 12 }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {services.map(svc => (
                                    <tr key={svc.id} style={{ borderBottom: "1px solid #f3f4f6" }}
                                        onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"}
                                        onMouseLeave={(e) => e.currentTarget.style.background = "white"}
                                    >
                                        <td style={{ padding: "12px 14px", color: "#9ca3af", fontWeight: 500 }}>#{svc.id}</td>
                                        <td style={{ padding: "12px 14px", fontWeight: 500, color: "#111" }}>{svc.nom_service}</td>
                                        <td style={{ padding: "12px 14px" }}>
                                            <span style={{ background: "#dcfce7", color: "#16a34a", padding: "2px 10px", borderRadius: 20, fontSize: 12, fontWeight: 500 }}>
                                                {svc.abreviation || "—"}
                                            </span>
                                        </td>
                                        <td style={{ padding: "12px 14px" }}>
                                            <span style={{ background: "#ede9fe", color: "#6d28d9", padding: "2px 10px", borderRadius: 20, fontSize: 12 }}>
                                                {divisions.find(d => d.id === svc.id_division)?.nom_division || "—"}
                                            </span>
                                        </td>
                                        <td style={{ padding: "12px 14px" }}>
                                            <div style={{ display: "flex", gap: 6 }}>
                                                <button style={btnSm} onClick={() => setModal({ type: "services", data: svc })}>Modifier</button>
                                                <button style={{ ...btnSm, color: "#dc2626", border: "1px solid #fca5a5" }} onClick={() => handleDelete("services", svc.id)}>Suppr.</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {modal?.type === "divisions" && (
                <DivisionModal
                    division={modal.data || null}
                    onClose={() => setModal(null)}
                    onSaved={(msg) => { setModal(null); setToast(msg); loadAll(); }}
                />
            )}
            {modal?.type === "services" && (
                <ServiceModal
                    service={modal.data || null}
                    divisions={divisions}
                    onClose={() => setModal(null)}
                    onSaved={(msg) => { setModal(null); setToast(msg); loadAll(); }}
                />
            )}

            <Toast message={toast} onDone={() => setToast("")} />
        </div>
    );
}