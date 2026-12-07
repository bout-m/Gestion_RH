import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";

const COLORS = ['#1e3a5f','#2563eb','#16a34a','#d97706','#dc2626','#7c3aed'];

const getInitials = (name = "") =>
    name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();

const getStatus = (emp) => {
    if (emp.est_eligible) return "eligible";
    if (emp.mois_restants !== null && emp.mois_restants <= 3) return "soon";
    return "no";
};

const STATUS_BADGE = {
    eligible: { label: "Éligible",         bg: "#dcfce7", color: "#16a34a" },
    soon:     { label: "Bientôt éligible", bg: "#fef3c7", color: "#d97706" },
    no:       { label: "Non éligible",     bg: "#f3f4f6", color: "#6b7280" },
};

const PER_PAGE = 10;

const EMPTY_FORM = {
    matricule: "", cin: "", fullname: "", sexe: "M",
    date_naissance: "", date_recrutement: "",
    id_service: "", id_cadre: "", id_grade: "",
    echelon_actuel: 1, date_effet_grade: "", date_effet_echelon: "",
    imputation_budgetaire: "", email: "", tel: "",
};

// ─── Toast ────────────────────────────────────────────────────────────────────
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
            background: "#1e3a5f", color: "#fff", padding: "12px 20px",
            borderRadius: 10, fontSize: 13, fontWeight: 500,
            boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
        }}>{message}</div>
    );
}

// ─── Field Component (DEHORS de tout composant) ──────────────────────────────
const Field = ({ label, id, full, errors, children }) => (
    <div style={{ gridColumn: full ? "1 / -1" : undefined }}>
        <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#374151", marginBottom: 5 }}>
            {label}
        </label>
        {children}
        {errors?.[id] && (
            <span style={{ fontSize: 11, color: "#dc2626", marginTop: 2, display: "block" }}>
                {errors[id]}
            </span>
        )}
    </div>
);

// ─── Modal Formulaire (DEHORS de Employees) ───────────────────────────────────
function EmployeeModal({ employee, services, cadres, grades, onClose, onSaved }) {
    const isEdit = !!employee;
    const [form, setForm] = useState(isEdit ? {
        matricule:             employee.matricule || "",
        cin:                   employee.cin || "",
        fullname:              employee.fullname || "",
        sexe:                  employee.sexe || "M",
        date_naissance:        employee.date_naissance?.slice(0, 10) || "",
        date_recrutement:      employee.date_recrutement?.slice(0, 10) || "",
        id_service:            employee.id_service || "",
        id_cadre:              employee.id_cadre || "",
        id_grade:              employee.id_grade || "",
        echelon_actuel:        employee.echelon_actuel || 1,
        date_effet_grade:      employee.date_effet_grade?.slice(0, 10) || "",
        date_effet_echelon:    employee.date_effet_echelon?.slice(0, 10) || "",
        imputation_budgetaire: employee.imputation_budgetaire || "",
        email:                 employee.email || "",
        tel:                   employee.tel || "",
    } : { ...EMPTY_FORM });

    const [loading, setLoading] = useState(false);
    const [errors,  setErrors]  = useState({});

    // ✅ useCallback évite la recréation à chaque render
    const set = useCallback(
        (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value })),
        []
    );

    const validate = () => {
        const err = {};
        if (!form.matricule)          err.matricule          = "Obligatoire";
        if (!form.cin)                err.cin                = "Obligatoire";
        if (!form.fullname)           err.fullname           = "Obligatoire";
        if (!form.date_naissance)     err.date_naissance     = "Obligatoire";
        if (!form.date_recrutement)   err.date_recrutement   = "Obligatoire";
        if (!form.id_service)         err.id_service         = "Obligatoire";
        if (!form.id_cadre)           err.id_cadre           = "Obligatoire";
        if (!form.id_grade)           err.id_grade           = "Obligatoire";
        if (!form.date_effet_grade)   err.date_effet_grade   = "Obligatoire";
        if (!form.date_effet_echelon) err.date_effet_echelon = "Obligatoire";
        return err;
    };

    const handleSubmit = async () => {
        const err = validate();
        if (Object.keys(err).length) { setErrors(err); return; }
        setLoading(true);
        try {
            if (isEdit) {
                await api.put(`/v1/employees/${employee.id}`, form);
            } else {
                await api.post("/v1/employees", form);
            }
            onSaved(isEdit ? "Employé modifié ✓" : "Employé ajouté ✓");
        } catch (e) {
            const msg = e.response?.data?.message
                || Object.values(e.response?.data?.errors || {}).flat().join(" — ")
                || "Erreur serveur";
            alert(msg);
        } finally {
            setLoading(false);
        }
    };

    const inp = (id) => ({
        border: `1px solid ${errors[id] ? '#dc2626' : '#d1d5db'}`,
        borderRadius: 8, padding: "9px 12px", fontSize: 13,
        width: "100%", outline: "none", boxSizing: "border-box",
        background: "white", color: "#111",
    });

    return (
        <div
            onClick={(e) => e.target === e.currentTarget && onClose()}
            style={{
                position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)",
                display: "flex", alignItems: "center", justifyContent: "center",
                zIndex: 1000, padding: 16,
            }}
        >
            <div style={{
                background: "white", borderRadius: 12,
                boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
                width: "100%", maxWidth: 600, padding: 28,
                maxHeight: "90vh", overflowY: "auto",
            }}>
                <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 20, color: "#1e3a5f" }}>
                    {isEdit ? " Modifier l'employé" : " Ajouter un employé"}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>

                    <Field label="Matricule *" id="matricule" errors={errors}>
                        <input style={inp("matricule")} value={form.matricule}
                            onChange={set("matricule")} placeholder="MAT001" />
                    </Field>

                    <Field label="CIN *" id="cin" errors={errors}>
                        <input style={inp("cin")} value={form.cin}
                            onChange={set("cin")} placeholder="AB123456" />
                    </Field>

                    <Field label="Nom complet *" id="fullname" full errors={errors}>
                        <input style={inp("fullname")} value={form.fullname}
                            onChange={set("fullname")} placeholder="Prénom NOM" />
                    </Field>

                    <Field label="Sexe *" id="sexe" errors={errors}>
                        <select style={inp("sexe")} value={form.sexe} onChange={set("sexe")}>
                            <option value="M">Masculin</option>
                            <option value="F">Féminin</option>
                        </select>
                    </Field>

                    <Field label="Date naissance *" id="date_naissance" errors={errors}>
                        <input type="date" style={inp("date_naissance")} value={form.date_naissance}
                            onChange={set("date_naissance")} />
                    </Field>

                    <Field label="Date recrutement *" id="date_recrutement" errors={errors}>
                        <input type="date" style={inp("date_recrutement")} value={form.date_recrutement}
                            onChange={set("date_recrutement")} />
                    </Field>

                    <Field label="Service *" id="id_service" errors={errors}>
                        <select style={inp("id_service")} value={form.id_service} onChange={set("id_service")}>
                            <option value="">-- Choisir --</option>
                            {services.map((s) => <option key={s.id} value={s.id}>{s.nom_service}</option>)}
                        </select>
                    </Field>

                    <Field label="Cadre *" id="id_cadre" errors={errors}>
                        <select style={inp("id_cadre")} value={form.id_cadre} onChange={set("id_cadre")}>
                            <option value="">-- Choisir --</option>
                            {cadres.map((c) => <option key={c.id} value={c.id}>{c.intitule_cadre}</option>)}
                        </select>
                    </Field>

                    <Field label="Grade *" id="id_grade" errors={errors}>
                        <select style={inp("id_grade")} value={form.id_grade} onChange={set("id_grade")}>
                            <option value="">-- Choisir --</option>
                            {grades.map((g) => <option key={g.id} value={g.id}>{g.intitule_grade}</option>)}
                        </select>
                    </Field>

                    <Field label="Échelon actuel" id="echelon_actuel" errors={errors}>
                        <input type="number" min={1} max={13} style={inp("echelon_actuel")}
                            value={form.echelon_actuel} onChange={set("echelon_actuel")} />
                    </Field>

                    <Field label="Date effet grade *" id="date_effet_grade" errors={errors}>
                        <input type="date" style={inp("date_effet_grade")} value={form.date_effet_grade}
                            onChange={set("date_effet_grade")} />
                    </Field>

                    <Field label="Date effet échelon *" id="date_effet_echelon" errors={errors}>
                        <input type="date" style={inp("date_effet_echelon")} value={form.date_effet_echelon}
                            onChange={set("date_effet_echelon")} />
                    </Field>

                    <Field label="Imputation budgétaire" id="imputation_budgetaire" errors={errors}>
                        <input style={inp("imputation_budgetaire")} value={form.imputation_budgetaire}
                            onChange={set("imputation_budgetaire")} placeholder="BUD-001" />
                    </Field>

                    <Field label="Téléphone" id="tel" errors={errors}>
                        <input style={inp("tel")} value={form.tel}
                            onChange={set("tel")} placeholder="0661234567" />
                    </Field>

                    <Field label="Email" id="email" full errors={errors}>
                        <input type="email" style={inp("email")} value={form.email}
                            onChange={set("email")} placeholder="nom@admin.ma" />
                    </Field>

                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 24 }}>
                    <button onClick={onClose} style={{
                        border: "1px solid #d1d5db", background: "white",
                        borderRadius: 8, padding: "9px 18px", fontSize: 13,
                        cursor: "pointer", color: "#374151",
                    }}>Annuler</button>
                    <button onClick={handleSubmit} disabled={loading} style={{
                        background: "#1e3a5f", color: "white", border: "none",
                        borderRadius: 8, padding: "9px 20px", fontSize: 13,
                        fontWeight: 500, cursor: "pointer", opacity: loading ? 0.7 : 1,
                    }}>
                        {loading ? "Enregistrement..." : isEdit ? "Enregistrer" : "Ajouter"}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── Confirm Delete ───────────────────────────────────────────────────────────
function ConfirmDelete({ employee, onCancel, onConfirm, loading }) {
    return (
        <div style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 1100, padding: 16,
        }}>
            <div style={{
                background: "white", borderRadius: 12, padding: 28,
                maxWidth: 380, width: "100%",
                boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
            }}>
                <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 10, color: "#1e3a5f" }}>
                    Confirmer la suppression
                </div>
                <p style={{ fontSize: 14, color: "#666", marginBottom: 24, lineHeight: 1.6 }}>
                    Voulez-vous vraiment supprimer{" "}
                    <strong style={{ color: "#111" }}>{employee.fullname}</strong>{" "}
                    ({employee.matricule}) ? Cette action est irréversible.
                </p>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                    <button onClick={onCancel} style={{
                        border: "1px solid #d1d5db", background: "white",
                        borderRadius: 8, padding: "9px 18px", fontSize: 13, cursor: "pointer", color: "#374151",
                    }}>Annuler</button>
                    <button onClick={onConfirm} disabled={loading} style={{
                        background: "#dc2626", color: "white", border: "none",
                        borderRadius: 8, padding: "9px 18px", fontSize: 13,
                        fontWeight: 500, cursor: "pointer", opacity: loading ? 0.7 : 1,
                    }}>
                        {loading ? "Suppression..." : "Supprimer"}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── Page principale ──────────────────────────────────────────────────────────
export default function Employees() {
    const [employees, setEmployees]         = useState([]);
    const [services, setServices]           = useState([]);
    const [cadres, setCadres]               = useState([]);
    const [grades, setGrades]               = useState([]);
    const [loading, setLoading]             = useState(true);
    const [search, setSearch]               = useState("");
    const [filterSexe, setFilterSexe]       = useState("");
    const [filterStatus, setFilterStatus]   = useState("");
    const [filterService, setFilterService] = useState("");
    const [page, setPage]                   = useState(1);
    const [modal, setModal]                 = useState(null);
    const [deleteTarget, setDeleteTarget]   = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [toast, setToast]                 = useState("");

    const loadAll = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get("/v1/employees");
            setEmployees(res.data);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadAll();
        api.get("/v1/services").then((r) => setServices(r.data)).catch(() => {});
        api.get("/v1/cadres").then((r)   => setCadres(r.data)).catch(() => {});
        api.get("/v1/grades").then((r)   => setGrades(r.data)).catch(() => {});
    }, [loadAll]);

    const filtered = employees.filter((e) => {
        const q = search.toLowerCase();
        if (q && !e.fullname?.toLowerCase().includes(q) &&
                 !e.matricule?.toLowerCase().includes(q) &&
                 !e.cin?.toLowerCase().includes(q)) return false;
        if (filterSexe    && e.sexe !== filterSexe) return false;
        if (filterStatus  && getStatus(e) !== filterStatus) return false;
        if (filterService && String(e.id_service) !== filterService) return false;
        return true;
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    const curPage    = Math.min(page, totalPages);
    const pageData   = filtered.slice((curPage - 1) * PER_PAGE, curPage * PER_PAGE);

    const stats = {
        total:    employees.length,
        eligible: employees.filter((e) => e.est_eligible).length,
        soon:     employees.filter((e) => !e.est_eligible && e.mois_restants !== null && e.mois_restants <= 3).length,
        hommes:   employees.filter((e) => e.sexe === "M").length,
        femmes:   employees.filter((e) => e.sexe === "F").length,
    };

    const handleDelete = async () => {
        setDeleteLoading(true);
        try {
            await api.delete(`/v1/employees/${deleteTarget.id}`);
            setDeleteTarget(null);
            setToast("Employé supprimé ✓");
            loadAll();
        } catch {
            alert("Erreur lors de la suppression");
        } finally {
            setDeleteLoading(false);
        }
    };

    const handleValiderPromotion = async (emp) => {
        if (!window.confirm(`Valider la promotion d'échelon pour ${emp.fullname} ?`)) return;
        try {
            await api.post(`/v1/employees/${emp.id}/promouvoir-echelon`, {
                date_effet: new Date().toISOString().slice(0, 10),
            });
            setToast(`Promotion de ${emp.fullname} validée ✓`);
            loadAll();
        } catch (e) {
            alert(e.response?.data?.message || "Erreur lors de la validation");
        }
    };

    const btnSm = {
        border: "1px solid #e5e7eb", background: "white",
        borderRadius: 7, padding: "5px 10px",
        fontSize: 12, cursor: "pointer", color: "#374151",
    };

    return (
        <div style={{ padding: 28, background: "#f5f7fa", minHeight: "100vh" }}>

            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
                <div>
                    <h1 style={{ fontSize: 22, fontWeight: 600, color: "#1e3a5f", margin: 0 }}>
                        Gestion des employés
                    </h1>
                    <p style={{ fontSize: 13, color: "#888", margin: "4px 0 0" }}>
                        {loading ? "Chargement..." : `${filtered.length} employé${filtered.length > 1 ? "s" : ""} trouvé${filtered.length > 1 ? "s" : ""}`}
                    </p>
                </div>
                <button onClick={() => setModal("add")} style={{
                    background: "#1e3a5f", color: "white", border: "none",
                    borderRadius: 9, padding: "10px 20px",
                    fontSize: 14, fontWeight: 500, cursor: "pointer",
                }}>
                    + Ajouter un employé
                </button>
            </div>

            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
                {[
                    { label: "Total employés",    value: stats.total,    color: "#1e3a5f" },
                    { label: "Éligibles",         value: stats.eligible, color: "#16a34a" },
                    { label: "Bientôt éligibles", value: stats.soon,     color: "#d97706" },
                    { label: "Hommes / Femmes",   value: `${stats.hommes} / ${stats.femmes}`, color: "#7c3aed" },
                ].map((s, i) => (
                    <div key={i} style={{
                        background: "white", borderRadius: 10, padding: "18px 20px",
                        borderLeft: `4px solid ${s.color}`,
                        boxShadow: "0 1px 4px rgba(0,0,0,0.06)"
                    }}>
                        <div style={{ fontSize: 28, fontWeight: 700, color: s.color }}>{s.value}</div>
                        <div style={{ fontSize: 13, color: "#666", marginTop: 4 }}>{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Filtres */}
            <div style={{ background: "white", borderRadius: 10, padding: "16px 20px", marginBottom: 16, boxShadow: "0 1px 4px rgba(0,0,0,0.06)", display: "flex", gap: 10, flexWrap: "wrap" }}>
                <input
                    style={{ border: "1px solid #d1d5db", borderRadius: 8, padding: "8px 12px", fontSize: 13, flex: 1, minWidth: 200, outline: "none" }}
                    placeholder="Rechercher nom, matricule, CIN..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                />
                <select style={{ border: "1px solid #d1d5db", borderRadius: 8, padding: "8px 12px", fontSize: 13, outline: "none" }}
                    value={filterSexe} onChange={(e) => { setFilterSexe(e.target.value); setPage(1); }}>
                    <option value="">Tous les sexes</option>
                    <option value="M">Homme</option>
                    <option value="F">Femme</option>
                </select>
                <select style={{ border: "1px solid #d1d5db", borderRadius: 8, padding: "8px 12px", fontSize: 13, outline: "none" }}
                    value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}>
                    <option value="">Tous les statuts</option>
                    <option value="eligible">Éligible</option>
                    <option value="soon">Bientôt éligible</option>
                    <option value="no">Non éligible</option>
                </select>
                <select style={{ border: "1px solid #d1d5db", borderRadius: 8, padding: "8px 12px", fontSize: 13, outline: "none" }}
                    value={filterService} onChange={(e) => { setFilterService(e.target.value); setPage(1); }}>
                    <option value="">Tous les services</option>
                    {services.map((s) => <option key={s.id} value={s.id}>{s.nom_service}</option>)}
                </select>
                {(search || filterSexe || filterStatus || filterService) && (
                    <button style={{ border: "1px solid #d1d5db", background: "white", borderRadius: 8, padding: "8px 14px", fontSize: 13, cursor: "pointer", color: "#374151" }}
                        onClick={() => { setSearch(""); setFilterSexe(""); setFilterStatus(""); setFilterService(""); setPage(1); }}>
                        Réinitialiser
                    </button>
                )}
            </div>

            {/* Tableau */}
            <div style={{ background: "white", borderRadius: 10, boxShadow: "0 1px 4px rgba(0,0,0,0.06)", overflow: "hidden" }}>
                <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 900 }}>
                        <thead>
                            <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e5e7eb" }}>
                                {["Matricule","Nom complet","Sx","Service","Grade","Échelon","Note /20","Statut","Mois rest.","Actions"].map((h) => (
                                    <th key={h} style={{ padding: "12px 14px", textAlign: "left", fontWeight: 600, color: "#374151", fontSize: 12, whiteSpace: "nowrap" }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={10} style={{ textAlign: "center", padding: 48, color: "#888" }}>Chargement...</td></tr>
                            ) : pageData.length === 0 ? (
                                <tr><td colSpan={10} style={{ textAlign: "center", padding: 48, color: "#888" }}>Aucun résultat trouvé</td></tr>
                            ) : pageData.map((emp) => {
                                const st    = getStatus(emp);
                                const badge = STATUS_BADGE[st];
                                const color = COLORS[emp.id % COLORS.length];
                                const svc   = services.find((s) => s.id === emp.id_service)?.nom_service || emp.service?.nom_service || "—";
                                const grd   = grades.find((g) => g.id === emp.id_grade)?.intitule_grade || emp.grade?.intitule_grade || "—";

                                return (
                                    <tr key={emp.id} style={{ borderBottom: "1px solid #f3f4f6" }}
                                        onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"}
                                        onMouseLeave={(e) => e.currentTarget.style.background = "white"}
                                    >
                                        <td style={{ padding: "12px 14px", fontWeight: 600, color: "#1e3a5f" }}>{emp.matricule}</td>
                                        <td style={{ padding: "12px 14px" }}>
                                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                                <div style={{
                                                    width: 34, height: 34, borderRadius: "50%",
                                                    background: color + "22", color: color,
                                                    display: "flex", alignItems: "center", justifyContent: "center",
                                                    fontSize: 12, fontWeight: 700, flexShrink: 0,
                                                }}>
                                                    {getInitials(emp.fullname)}
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: 500, color: "#111" }}>{emp.fullname}</div>
                                                    <div style={{ fontSize: 11, color: "#9ca3af" }}>{emp.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: "12px 14px" }}>
                                            <span style={{
                                                padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 500,
                                                background: emp.sexe === "M" ? "#dbeafe" : "#fce7f3",
                                                color:      emp.sexe === "M" ? "#1d4ed8"  : "#9d174d",
                                            }}>{emp.sexe}</span>
                                        </td>
                                        <td style={{ padding: "12px 14px", color: "#374151", maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{svc}</td>
                                        <td style={{ padding: "12px 14px", color: "#374151", maxWidth: 150, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{grd}</td>
                                        <td style={{ padding: "12px 14px", textAlign: "center" }}>
                                            <span style={{ fontWeight: 600, color: "#1e3a5f" }}>{emp.echelon_actuel}</span>
                                        </td>
                                        <td style={{ padding: "12px 14px", textAlign: "center" }}>
                                            {emp.derniere_note !== null ? (
                                                <span style={{
                                                    padding: "2px 8px", borderRadius: 20, fontSize: 12, fontWeight: 500,
                                                    background: emp.derniere_note >= 16 ? "#dcfce7" : emp.derniere_note >= 12 ? "#fef3c7" : "#fee2e2",
                                                    color:      emp.derniere_note >= 16 ? "#16a34a" : emp.derniere_note >= 12 ? "#d97706"  : "#dc2626",
                                                }}>
                                                    {Number(emp.derniere_note).toFixed(1)}
                                                </span>
                                            ) : <span style={{ color: "#d1d5db" }}>—</span>}
                                        </td>
                                        <td style={{ padding: "12px 14px" }}>
                                            <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 500, background: badge.bg, color: badge.color }}>
                                                {badge.label}
                                            </span>
                                        </td>
                                        <td style={{ padding: "12px 14px", textAlign: "center", color: st === "soon" ? "#d97706" : "#9ca3af", fontWeight: st === "soon" ? 600 : 400 }}>
                                            {st === "eligible" ? "—" : emp.mois_restants !== null ? `${emp.mois_restants} mois` : "—"}
                                        </td>
                                        <td style={{ padding: "12px 14px" }}>
                                            <div style={{ display: "flex", gap: 5, flexWrap: "nowrap" }}>
                                                {st === "eligible" && (
                                                    <button style={{ ...btnSm, background: "#dcfce7", color: "#16a34a", border: "1px solid #bbf7d0", fontWeight: 600 }}
                                                        onClick={() => handleValiderPromotion(emp)}>
                                                        Valider
                                                    </button>
                                                )}
                                                <button style={btnSm} onClick={() => setModal(emp)}>Modifier</button>
                                                <button style={{ ...btnSm, color: "#dc2626", border: "1px solid #fca5a5" }} onClick={() => setDeleteTarget(emp)}>Suppr.</button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", borderTop: "1px solid #f3f4f6", fontSize: 13, color: "#6b7280" }}>
                    <span>
                        {filtered.length > 0
                            ? `${(curPage - 1) * PER_PAGE + 1}–${Math.min(curPage * PER_PAGE, filtered.length)} sur ${filtered.length}`
                            : "0 résultats"}
                    </span>
                    <div style={{ display: "flex", gap: 4 }}>
                        <button style={btnSm} disabled={curPage <= 1} onClick={() => setPage(curPage - 1)}>‹</button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                            <button key={p} onClick={() => setPage(p)} style={{
                                ...btnSm,
                                background: p === curPage ? "#1e3a5f" : "white",
                                color:      p === curPage ? "white"   : "#374151",
                                border:     p === curPage ? "none"    : "1px solid #e5e7eb",
                                fontWeight: p === curPage ? 600       : 400,
                            }}>{p}</button>
                        ))}
                        <button style={btnSm} disabled={curPage >= totalPages} onClick={() => setPage(curPage + 1)}>›</button>
                    </div>
                </div>
            </div>

            {modal && (
                <EmployeeModal
                    employee={modal === "add" ? null : modal}
                    services={services} cadres={cadres} grades={grades}
                    onClose={() => setModal(null)}
                    onSaved={(msg) => { setModal(null); setToast(msg); loadAll(); }}
                />
            )}

            {deleteTarget && (
                <ConfirmDelete
                    employee={deleteTarget} loading={deleteLoading}
                    onCancel={() => setDeleteTarget(null)}
                    onConfirm={handleDelete}
                />
            )}

            <Toast message={toast} onDone={() => setToast("")} />
        </div>
    );
}