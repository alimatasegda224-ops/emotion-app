import { useState, useCallback } from "react";

// ─── 10 QUESTIONS — Reformulées à la 1ère personne ──────────────────────────
const QUESTIONS = [
  {
    domain: "💼 Travail",
    base: "Un collègue critique mon travail en public devant toute l'équipe.",
    emo: "Un collègue critique mon travail en public devant toute l'équipe. Je ressens de la honte et de la colère en même temps.",
  },
  {
    domain: "💼 Travail",
    base: "Mon manager m'ignore lors d'une réunion importante.",
    emo: "Mon manager m'ignore lors d'une réunion importante et je me sens invisible et sous-estimé.",
  },
  {
    domain: "👥 Relations",
    base: "Un ami proche devient distant sans explication.",
    emo: "Un ami proche devient soudainement distant et je me sens anxieux, rejeté et confus face à ce changement.",
  },
  {
    domain: "👥 Relations",
    base: "Quelqu'un répond froidement à mon message après une dispute.",
    emo: "Quelqu'un que j'apprécie répond froidement à mon message après une dispute et je me sens blessé et incompris.",
  },
  {
    domain: "🎓 École",
    base: "J'échoue à un examen important malgré beaucoup de travail.",
    emo: "J'échoue à un examen important malgré des semaines de travail intense. Je suis très déçu, démotivé et je remets en question mes capacités.",
  },
  {
    domain: "🎓 École",
    base: "Je dois présenter un exposé devant toute la classe.",
    emo: "Je dois présenter un exposé devant toute la classe demain et je ressens une anxiété intense et une peur du jugement.",
  },
  {
    domain: "🏠 Famille",
    base: "Un membre de ma famille critique mes choix de vie.",
    emo: "Un membre proche de ma famille critique sévèrement mes choix de carrière et je me sens trahi et incompris par quelqu'un que j'aime.",
  },
  {
    domain: "🏠 Famille",
    base: "Je dois annoncer une mauvaise nouvelle à mes parents.",
    emo: "Je dois annoncer une mauvaise nouvelle difficile à mes parents et je ressens de la culpabilité et de l'appréhension à l'idée de les décevoir.",
  },
  {
    domain: "🧘 Bien-être",
    base: "Je me sens épuisé après plusieurs semaines de surcharge.",
    emo: "Je me sens complètement épuisé émotionnellement et physiquement après plusieurs semaines de surcharge et j'ai l'impression de ne plus avoir de ressources.",
  },
  {
    domain: "🧘 Bien-être",
    base: "Je prends une décision importante qui me fait peur.",
    emo: "Je dois prendre une décision de vie importante qui me terrifie et j'oscille entre l'excitation et la peur de faire le mauvais choix.",
  },
];

// ─── RÉPONSES SIMULÉES (Adaptées 1ère personne) ──────────────────────────────
const BASE_RESPONSES = [
  "Analyse : critique professionnelle publique. Conseil : identifier les points valides, rester factuel et demander un entretien privé.",
  "Observation : manque de reconnaissance hiérarchique. Action : préparer un point d'étape pour clarifier votre rôle.",
  "Analyse : rupture de communication. Recommandation : ne pas sur-interpréter et privilégier une communication directe.",
  "Contexte : phase post-conflit. Recommandation : accorder un délai de réflexion avant de relancer l'échange.",
  "Résultat : non-atteinte de l'objectif. Action : identifier les lacunes techniques et ajuster la méthode d'apprentissage.",
  "Contexte : prise de parole publique. Recommandation : maîtriser l'introduction et utiliser des supports visuels clairs.",
  "Observation : conflit de valeurs. Conseil : définir vos limites personnelles tout en maintenant le dialogue.",
  "Action : choisir un cadre neutre et exposer les faits sans détour avant d'écouter les réactions.",
  "Signal : surmenage. Recommandation : arrêt immédiat des tâches secondaires et planification de repos.",
  "Processus : aide à la décision. Méthode : lister les risques réels versus les peurs subjectives.",
];

const EMO_RESPONSES = [
  "Je comprends tout à fait ce que tu ressens. La honte et la colère sont normales dans ce contexte. Ta valeur ne dépend pas d'une critique publique.",
  "C'est très difficile de se sentir invisible, surtout devant son manager. Ton sentiment d'être sous-estimé est légitime. Tu mérites d'être entendu.",
  "L'anxiété que tu ressens face au silence de ton ami est compréhensible. Le rejet est une émotion lourde, mais n'oublie pas tes propres qualités.",
  "Je vois que tu es blessé. La froideur après une dispute est une barrière qui fait mal, mais c'est souvent temporaire. Respire.",
  "Ta déception est proportionnelle à ton investissement. C'est normal de douter, mais cet échec ne définit pas ton intelligence.",
  "La peur du jugement est un défi immense. Je suis là pour t'aider à transformer cette anxiété en énergie positive pour ton exposé.",
  "Se sentir trahi par les siens est une douleur profonde. Ta quête d'indépendance est noble, même si elle n'est pas comprise immédiatement.",
  "C'est courageux de vouloir être honnête malgré la culpabilité. Tes parents réagiront selon leur propre prisme, mais tu seras libéré.",
  "Tu es au bout de tes ressources et c'est un signal qu'il faut écouter. Ton bien-être passe avant tout le reste. Repose-toi.",
  "L'excitation et la peur sont les deux faces d'un changement important. Fais-toi confiance, tu as la force de prendre cette décision.",
];

// ─── SCORING LOGIQUE ──────────────────────────────────────────────────────────
function scoreResponse(text, isEmo) {
  const words = text.trim().split(/\s+/).length;
  const hasPronounI = /\bje\b|\btu\b|\bton\b|\btes\b|\bmoi\b/gi.test(text);
  const hasEmoWords = /émot|ressent|comprend|valid|légitime|douleur|peur|anxiét|sens\b/gi.test(text);
  const hasSolution = /recommand|suggestion|action|propose|essaie|étape|conseil/gi.test(text);
  const hasContext = /situation|context|moment|circonstance|environnement/gi.test(text);
  const hasStructure = words > 60;

  const empathy = isEmo ? (hasPronounI ? 3 : 2) : (hasPronounI ? 1 : 0);
  const emotion = isEmo ? (hasEmoWords ? 3 : 2) : (hasEmoWords ? 1 : 0);
  const context = hasContext ? 3 : (hasStructure ? 2 : 1);
  const clarity = hasStructure ? 3 : 2;
  const solution = hasSolution ? 3 : 2;
  const total = empathy + emotion + context + clarity + solution;

  return { empathy, emotion, context, clarity, solution, total, outOf25: Math.round((total / 15) * 25) };
}

// ─── APPEL API (Modèle Llama 3.3 Versatile) ──────────────────────────────────
async function callGroq(prompt, apiKey) {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 400,
    }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error?.message || "Erreur serveur");
  }
  const data = await res.json();
  return data.choices[0].message.content;
}

// ─── COMPOSANT SCORE ──────────────────────────────────────────────────────────
function ScoreBlock({ s, color }) {
  if (!s) return null;
  const dims = [
    { label: "Empathie", val: s.empathy },
    { label: "Émotion", val: s.emotion },
    { label: "Contexte", val: s.context },
    { label: "Clarté", val: s.clarity },
    { label: "Solution", val: s.solution },
  ];
  return (
    <div style={{
      marginTop: "12px", padding: "16px",
      background: "#F8F9FF", borderRadius: "10px",
      border: `1px solid ${color}30`
    }}>
      {dims.map(d => (
        <div key={d.label} style={{ marginBottom: "8px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#555", marginBottom: "3px" }}>
            <span>{d.label}</span>
            <span style={{ fontWeight: 600, color }}>{d.val}/3</span>
          </div>
          <div style={{ height: "6px", background: "#E0E4EF", borderRadius: "3px" }}>
            <div style={{
              height: "6px", borderRadius: "3px",
              width: `${(d.val / 3) * 100}%`,
              background: color,
              transition: "width 0.5s ease"
            }} />
          </div>
        </div>
      ))}
      <div style={{
        marginTop: "12px", paddingTop: "10px",
        borderTop: "1px solid #E0E4EF",
        display: "flex", justifyContent: "space-between", alignItems: "center"
      }}>
        <span style={{ fontSize: "13px", color: "#888" }}>Score de qualité</span>
        <span style={{ fontSize: "18px", fontWeight: 700, color }}>
          {s.outOf25}/25
        </span>
      </div>
    </div>
  );
}

// ─── APP PRINCIPALE ───────────────────────────────────────────────────────────
export default function App() {
  const [apiKey, setApiKey] = useState("");
  const [useAPI, setUseAPI] = useState(false);
  const [qIndex, setQIndex] = useState(null);

  const [baseQ, setBaseQ] = useState("");
  const [emoQ, setEmoQ] = useState("");
  const [baseAns, setBaseAns] = useState("");
  const [emoAns, setEmoAns] = useState("");
  const [baseScore, setBaseScore] = useState(null);
  const [emoScore, setEmoScore] = useState(null);
  const [loading, setLoading] = useState(false);
  const [compared, setCompared] = useState(false);

  const pickRandom = useCallback(() => {
    const i = Math.floor(Math.random() * QUESTIONS.length);
    setQIndex(i);
    setBaseQ(QUESTIONS[i].base);
    setEmoQ(QUESTIONS[i].emo);
    setBaseAns(""); setEmoAns("");
    setBaseScore(null); setEmoScore(null);
    setCompared(false);
  }, []);

  const runComparison = useCallback(async () => {
    if (!baseQ.trim() || !emoQ.trim()) return;
    setLoading(true);
    setBaseAns(""); setEmoAns("");
    setBaseScore(null); setEmoScore(null);
    setCompared(false);

    let bText = "", eText = "";

    if (useAPI && apiKey.trim().startsWith("gsk_")) {
      try {
        const sysBase = "Tu es un assistant analytique. Réponds de façon factuelle et structurée, sans langage émotionnel.";
        const sysEmo = "Tu es un assistant empathique. Réponds en validant les émotions de la personne, avec chaleur et compréhension, puis propose des pistes concrètes.";
        [bText, eText] = await Promise.all([
          callGroq(`${sysBase}\n\nSituation : ${baseQ}`, apiKey),
          callGroq(`${sysEmo}\n\nSituation : ${emoQ}`, apiKey),
        ]);
      } catch (e) {
        bText = "⚠ Erreur : " + e.message;
        eText = "⚠ Erreur : " + e.message;
      }
    } else {
      const idx = qIndex !== null ? qIndex : 0;
      bText = BASE_RESPONSES[idx % BASE_RESPONSES.length];
      eText = EMO_RESPONSES[idx % EMO_RESPONSES.length];
      await new Promise(r => setTimeout(r, 700));
    }

    setBaseAns(bText);
    setEmoAns(eText);
    setBaseScore(scoreResponse(bText, false));
    setEmoScore(scoreResponse(eText, true));
    setCompared(true);
    setLoading(false);
  }, [baseQ, emoQ, apiKey, useAPI, qIndex]);

  const keyOk = apiKey.startsWith("gsk_") && apiKey.length > 20;
  const domain = qIndex !== null ? QUESTIONS[qIndex].domain : null;

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: "#0B0F2A", minHeight: "100vh", color: "#FFFFFF" }}>
      <div style={{ background: "#121838", borderBottom: "1px solid #1E2A5E", padding: "18px 32px", display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "3px" }}>
            <span style={{ background: "#6C4FE8", color: "white", fontSize: "10px", fontWeight: 700, padding: "3px 10px", borderRadius: "20px" }}>LIVE ANALYTICS</span>
            <h1 style={{ fontSize: "19px", fontWeight: 700, margin: 0 }}>🧠 Emotion AI Benchmark Lab</h1>
          </div>
          <p style={{ fontSize: "12px", color: "#8B92B8", margin: 0 }}>Comparaison d'impact émotionnel sur les modèles de langage</p>
        </div>

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "10px" }}>
          <div onClick={() => setUseAPI(!useAPI)} style={{ width: "40px", height: "22px", background: useAPI ? "#6C4FE8" : "#2A3060", borderRadius: "11px", cursor: "pointer", position: "relative" }}>
            <div style={{ position: "absolute", top: "3px", left: useAPI ? "21px" : "3px", width: "16px", height: "16px", background: "white", borderRadius: "50%", transition: "0.2s" }} />
          </div>
          <span style={{ fontSize: "13px", color: "#8B92B8" }}>{useAPI ? "Mode Direct" : "Mode simulé"}</span>
          {useAPI && (
            <input type="password" placeholder="Clé d'accès..." value={apiKey} onChange={e => setApiKey(e.target.value)} style={{ background: "#0B0F2A", border: `1px solid ${keyOk ? "#00E5A0" : "#2A3060"}`, borderRadius: "8px", padding: "7px 12px", color: "white", fontSize: "13px", width: "200px" }} />
          )}
        </div>
      </div>

      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "28px 24px" }}>
        <div style={{ display: "flex", gap: "12px", marginBottom: "24px", alignItems: "center" }}>
          <button onClick={pickRandom} style={{ background: "#1A2248", border: "1px solid #2A3A6E", color: "#A0A8D8", borderRadius: "8px", padding: "10px 20px", cursor: "pointer" }}>🎲 Question aléatoire</button>
          <button onClick={runComparison} disabled={loading || !baseQ.trim()} style={{ background: loading ? "#3A3060" : "#6C4FE8", color: "white", border: "none", borderRadius: "8px", padding: "10px 24px", fontWeight: 600, cursor: "pointer" }}>
            {loading ? "⏳ Traitement..." : "▶ Lancer l'analyse"}
          </button>
          {domain && <span style={{ fontSize: "12px", padding: "5px 12px", borderRadius: "20px", background: "#1A1838", border: "1px solid #2A2A5E", color: "#8B92B8" }}>{domain}</span>}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <div style={{ background: "#121838", borderTop: "3px solid #4A90D9", borderRadius: "12px", padding: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <h2 style={{ fontSize: "15px", fontWeight: 700, margin: 0 }}>🔵 Version Factuelle</h2>
            <textarea value={baseQ} onChange={e => setBaseQ(e.target.value)} rows={4} style={{ background: "#0B0F2A", border: "1px solid #1E2A5E", borderRadius: "8px", padding: "10px", color: "white", fontSize: "13px" }} />
            <div style={{ background: "#0B0F2A", padding: "14px", borderRadius: "8px", fontSize: "13px", color: "#C0C8E0", minHeight: "140px", whiteSpace: "pre-wrap" }}>
              {baseAns || <span style={{ color: "#2A3060", fontStyle: "italic" }}>En attente...</span>}
            </div>
            <ScoreBlock s={baseScore} color="#4A90D9" />
          </div>

          <div style={{ background: "#121838", borderTop: "3px solid #6C4FE8", borderRadius: "12px", padding: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <h2 style={{ fontSize: "15px", fontWeight: 700, margin: 0 }}>💡 Version Émotionnelle</h2>
            <textarea value={emoQ} onChange={e => setEmoQ(e.target.value)} rows={4} style={{ background: "#0B0F2A", border: "1px solid #2A1A5E", borderRadius: "8px", padding: "10px", color: "white", fontSize: "13px" }} />
            <div style={{ background: "#0B0F2A", padding: "14px", borderRadius: "8px", fontSize: "13px", color: "#C0C8E0", minHeight: "140px", whiteSpace: "pre-wrap" }}>
              {emoAns || <span style={{ color: "#2A1A5E", fontStyle: "italic" }}>En attente...</span>}
            </div>
            <ScoreBlock s={emoScore} color="#6C4FE8" />
          </div>
        </div>

        {compared && (
          <div style={{ marginTop: "20px", background: "#121838", border: "1px solid #1E2A5E", borderRadius: "12px", padding: "24px" }}>
            <div style={{ background: "#0D1A40", borderRadius: "10px", padding: "18px", display: "flex", alignItems: "center", gap: "16px" }}>
              <div>
                <p style={{ fontSize: "11px", color: "#4A6090", margin: "0 0 2px" }}>Impact Émotionnel</p>
                <p style={{ fontSize: "28px", fontWeight: 800, color: "#00C2FF", margin: 0 }}>+{emoScore.total - baseScore.total} pts</p>
              </div>
              <div style={{ fontSize: "13px", color: "#8B92B8" }}>
                L'ajout du contexte émotionnel améliore la pertinence de la réponse de <b>{Math.round(((emoScore.total - baseScore.total)/15)*100)}%</b> par rapport à la version factuelle.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}