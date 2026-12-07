import { useState, useEffect, useRef, useCallback } from "react";
import api from "../api/axios";

const SUGGESTIONS = [
    "Combien d'employés sont éligibles ?",
    "Qui part à la retraite cette année ?",
    "Quelle est la moyenne des notes des employés éligibles ?",
    "Montre-moi les employés bientôt éligibles",
    "Combien de femmes dans l'administration ?",
    "Quel service a le plus d'éligibles ?",
    "Quel service a les meilleures notes ?",

];

function TypingDots() {
    return (
        <div style={{ display: "flex", gap: 4, padding: "10px 14px", alignItems: "center" }}>
            {[0, 1, 2].map(i => (
                <div key={i} style={{
                    width: 7, height: 7, borderRadius: "50%",
                    background: "#94a3b8",
                    animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                }} />
            ))}
            <style>{`
                @keyframes bounce {
                    0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
                    40% { transform: translateY(-6px); opacity: 1; }
                }
            `}</style>
        </div>
    );
}

function Message({ msg }) {
    const isUser = msg.role === "user";
    return (
        <div style={{
            display: "flex",
            justifyContent: isUser ? "flex-end" : "flex-start",
            marginBottom: 12,
        }}>
            {!isUser && (
                <div style={{
                    width: 30, height: 30, borderRadius: "50%",
                    background: "#1e3a5f", color: "white",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 14, flexShrink: 0, marginRight: 8, marginTop: 2,
                }}>✨</div>
            )}
            <div style={{
                maxWidth: "78%",
                background: isUser ? "#1e3a5f" : "white",
                color: isUser ? "white" : "#111",
                padding: "10px 14px",
                borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                fontSize: 13,
                lineHeight: 1.6,
                boxShadow: isUser ? "none" : "0 1px 4px rgba(0,0,0,0.08)",
                border: isUser ? "none" : "0.5px solid #e5e7eb",
                whiteSpace: "pre-wrap",
            }}>
                {msg.content}
            </div>
        </div>
    );
}

export default function AIAssistant() {
    const [open,     setOpen]     = useState(false);
    const [messages, setMessages] = useState([{
        role: "assistant",
        content: "Bonjour ! Je suis votre Assistant RH intelligent \nJe peux répondre à toutes vos questions sur les employés, les promotions, les notations et les statistiques.\nComment puis-je vous aider ?",
    }]);
    const [input,    setInput]    = useState("");
    const [loading,  setLoading]  = useState(false);
    const [dashData, setDashData] = useState(null);
    const bottomRef = useRef(null);
    const inputRef  = useRef(null);

    // Charger les données du dashboard pour donner le contexte à l'IA
    useEffect(() => {
        api.get("/v1/dashboard").then(r => setDashData(r.data)).catch(() => {});
    }, []);

    // Auto-scroll
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading]);

    // Focus input quand on ouvre
    useEffect(() => {
        if (open) setTimeout(() => inputRef.current?.focus(), 100);
    }, [open]);

    const buildContext = useCallback(() => {
        if (!dashData) return "Données non disponibles.";
        const d = dashData;
        return `
Tu es un assistant RH expert pour une administration publique marocaine.
Tu as accès aux données RH en temps réel. Réponds en français, de façon claire et concise.
Utilise des chiffres précis quand disponibles. Sois professionnel mais accessible.

=== DONNÉES RH EN TEMPS RÉEL ===

STATISTIQUES GÉNÉRALES:
- Total employés: ${d.stats?.total_employes ?? 0}
- Éligibles à la promotion: ${d.stats?.total_eligibles ?? 0}
- Promotions ce mois: ${d.stats?.promotions_ce_mois ?? 0}
- Promotions cette année: ${d.stats?.promotions_cette_annee ?? 0}

RÉPARTITION PAR SEXE:
${d.par_sexe?.map(s => `- ${s.sexe}: ${s.total} employé(s)`).join("\n") ?? "N/A"}

RÉPARTITION PAR CADRE:
${d.par_cadre?.map(c => `- ${c.cadre}: ${c.total} employé(s)`).join("\n") ?? "N/A"}

RÉPARTITION PAR SERVICE:
${d.par_service?.map(s => `- ${s.service}: ${s.total} employé(s) dont ${s.eligibles} éligible(s)`).join("\n") ?? "N/A"}

RÉPARTITION BUDGÉTAIRE:
${d.par_budget?.map(b => `- ${b.budget}: ${b.total} employé(s)`).join("\n") ?? "N/A"}

TRANCHES D'ÂGE:
- Moins de 30 ans: ${d.par_age?.moins_30 ?? 0}
- 30-40 ans: ${d.par_age?.["30_40"] ?? 0}
- 40-50 ans: ${d.par_age?.["40_50"] ?? 0}
- 50-60 ans: ${d.par_age?.["50_60"] ?? 0}
- Plus de 60 ans: ${d.par_age?.plus_60 ?? 0}

EMPLOYÉS ÉLIGIBLES À L'AVANCEMENT (${d.eligibles?.length ?? 0}):
${d.eligibles?.map(e =>
    `- ${e.fullname} (${e.matricule}) | Grade: ${e.grade} | Échelon: ${e.echelon_actuel} | Note: ${e.derniere_note}/20 | Service: ${e.service} | ${e.mois_ecoule}/${e.duree_requise} mois`
).join("\n") ?? "Aucun"}

BIENTÔT ÉLIGIBLES (${d.bientot_eligibles?.length ?? 0}):
${d.bientot_eligibles?.map(e =>
    `- ${e.fullname} (${e.matricule}) | Grade: ${e.grade} | Échelon: ${e.echelon_actuel} | ${e.mois_restants} mois restants`
).join("\n") ?? "Aucun"}

DÉPARTS À LA RETRAITE DANS LES 5 ANS (${d.retraite_dans_5ans?.length ?? 0}):
${d.retraite_dans_5ans?.map(e =>
    `- ${e.fullname} (${e.matricule}) | Âge: ${e.age_actuel} ans | Retraite: ${e.date_retraite} | ${e.annees_restantes} an(s) restant(s) | Grade: ${e.grade}`
).join("\n") ?? "Aucun"}
`;
    }, [dashData]);

    const sendMessage = useCallback(async (text) => {
    const userMsg = text || input.trim();
    if (!userMsg || loading) return;

    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMsg }]);
    setLoading(true);

    try {
        const context = buildContext();

        const history = messages
            .slice(-6)
            .map(m => ({ role: m.role, content: m.content }));

        // ✅ Appel via Laravel (plus de problème CORS)
        const response = await api.post("/v1/ai/chat", {
            system: context,
            messages: [
                ...history,
                { role: "user", content: userMsg }
            ],
        });

        const reply = response.data?.content?.[0]?.text
            || "Désolé, je n'ai pas pu traiter votre demande.";

        setMessages(prev => [...prev, { role: "assistant", content: reply }]);

    } catch (err) {
        console.error("AI Error:", err);
        const errMsg = err.response?.data?.error || "Une erreur s'est produite.";
        setMessages(prev => [...prev, {
            role: "assistant",
            content: ` ${errMsg}`,
        }]);
    } finally {
        setLoading(false);
    }
}, [input, loading, messages, buildContext]);

    const handleKey = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const clearChat = () => {
        setMessages([{
            role: "assistant",
            content: "Conversation réinitialisée. Comment puis-je vous aider ?",
        }]);
    };

    return (
        <>
            {/* Bouton flottant */}
            <button
                onClick={() => setOpen(o => !o)}
                style={{
                    position: "fixed", bottom: 28, right: 28, zIndex: 9000,
                    width: 56, height: 56, borderRadius: "50%",
                    background: open ? "#374151" : "#1e3a5f",
                    color: "white", border: "none", cursor: "pointer",
                    fontSize: 22, boxShadow: "0 4px 20px rgba(30,58,95,0.4)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "all 0.2s",
                }}
                title="Assistant RH IA"
            >
                {open ? "✕" : "✨"}
            </button>

            {/* Fenêtre du chat */}
            {open && (
                <div style={{
                    position: "fixed", bottom: 80, right: 28, zIndex: 8999,
                    width: 380, height: 550,
                    background: "#f8fafc",
                    borderRadius: 16,
                    boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
                    border: "0.5px solid #e2e8f0",
                    display: "flex", flexDirection: "column",
                    overflow: "hidden",
                }}>

                    {/* Header */}
                    <div style={{
                        background: "#1e3a5f", color: "white",
                        padding: "14px 18px",
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{
                                width: 36, height: 36, borderRadius: "50%",
                                background: "rgba(255,255,255,0.15)",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                fontSize: 18,
                            }}>✨</div>
                            <div>
                                <div style={{ fontWeight: 600, fontSize: 14 }}>Assistant RH</div>
                            </div>
                        </div>
                        <button onClick={clearChat} style={{
                            background: "rgba(255,255,255,0.1)", border: "none",
                            color: "white", borderRadius: 8, padding: "5px 10px",
                            fontSize: 11, cursor: "pointer",
                        }}>
                            Effacer
                        </button>
                    </div>

                    {/* Messages */}
                    <div style={{
                        flex: 1, overflowY: "auto", padding: "16px 14px",
                        display: "flex", flexDirection: "column",
                    }}>
                        {messages.map((msg, i) => (
                            <Message key={i} msg={msg} />
                        ))}
                        {loading && (
                            <div style={{ display: "flex", alignItems: "flex-start", marginBottom: 12 }}>
                                <div style={{
                                    width: 30, height: 30, borderRadius: "50%",
                                    background: "#1e3a5f", color: "white",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    fontSize: 14, marginRight: 8,
                                }}>✨</div>
                                <div style={{
                                    background: "white", borderRadius: "18px 18px 18px 4px",
                                    border: "0.5px solid #e5e7eb",
                                    boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
                                }}>
                                    <TypingDots />
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* Suggestions */}
                    {messages.length <= 1 && (
                        <div style={{ padding: "0 14px 10px", display: "flex", flexWrap: "wrap", gap: 6 }}>
                            {SUGGESTIONS.map((s, i) => (
                                <button key={i} onClick={() => sendMessage(s)} style={{
                                    background: "white", border: "0.5px solid #e2e8f0",
                                    borderRadius: 20, padding: "5px 12px",
                                    fontSize: 11, cursor: "pointer", color: "#374151",
                                    boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
                                }}>
                                    {s}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input */}
                    <div style={{
                        padding: "10px 14px 14px",
                        borderTop: "0.5px solid #e2e8f0",
                        background: "white",
                        display: "flex", gap: 8, alignItems: "flex-end",
                    }}>
                        <textarea
                            ref={inputRef}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKey}
                            placeholder="Posez votre question..."
                            rows={1}
                            style={{
                                flex: 1, border: "1px solid #e2e8f0",
                                borderRadius: 12, padding: "9px 12px",
                                fontSize: 13, outline: "none", resize: "none",
                                fontFamily: "inherit", lineHeight: 1.5,
                                maxHeight: 80, overflowY: "auto",
                            }}
                        />
                        <button
                            onClick={() => sendMessage()}
                            disabled={!input.trim() || loading}
                            style={{
                                width: 38, height: 38, borderRadius: "50%",
                                background: input.trim() && !loading ? "#1e3a5f" : "#e2e8f0",
                                color: input.trim() && !loading ? "white" : "#94a3b8",
                                border: "none", cursor: input.trim() && !loading ? "pointer" : "default",
                                fontSize: 16, display: "flex", alignItems: "center",
                                justifyContent: "center", flexShrink: 0,
                                transition: "all 0.2s",
                            }}
                        >
                            ➤
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}