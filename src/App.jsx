import { useState, useRef } from "react";

const C={bg:"#000",surface:"#0d0d0d",surface2:"#161616",surface3:"#1c1c1e",card:"#1c1c1e",border:"rgba(255,255,255,0.08)",borderLight:"rgba(255,255,255,0.12)",text:"#f5f5f7",textSec:"#86868b",textDim:"#48484a",accent:"#0a84ff",green:"#30d158",red:"#ff453a",orange:"#ff9f0a",purple:"#bf5af2",teal:"#64d2ff",yellow:"#ffd60a",pink:"#ff375f"};
const css=`*{margin:0;padding:0;box-sizing:border-box}body{background:${C.bg};font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display','Helvetica Neue',sans-serif;-webkit-font-smoothing:antialiased}::selection{background:${C.accent}40}::-webkit-scrollbar{width:6px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:${C.textDim};border-radius:3px}@keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}@keyframes spin{to{transform:rotate(360deg)}}.fi{animation:fadeIn .3s ease-out forwards}`;

const THEMES=[
  {id:"easter",name:"Easter Sale",emoji:"🐣",headline:"EASTER SALE",sub:"Hop into savings",colors:"Pastel pink, lavender, mint green, cream white, soft yellow",mood:"Spring, fresh, playful, light",elements:"Easter eggs, spring flowers, bunny silhouettes, pastel color blocks, soft gradients",offer:"Up to 40% off"},
  {id:"valentines",name:"Valentine's Day",emoji:"💝",headline:"VALENTINE'S SALE",sub:"Love at first save",colors:"Deep red, soft blush pink, rose gold, cream, burgundy",mood:"Romantic, warm, elegant, intimate",elements:"Hearts, roses, romantic glow, gift ribbons, soft bokeh",offer:"20% off for your loved ones"},
  {id:"summer",name:"Summer Sale",emoji:"☀️",headline:"SUMMER SALE",sub:"Hot deals, cool savings",colors:"Bright coral, ocean blue, sunny yellow, tropical green, white",mood:"Energetic, bright, fresh, tropical",elements:"Sun rays, palm leaves, water droplets, tropical vibes, bold gradients",offer:"Up to 50% off"},
  {id:"bts",name:"Back to School",emoji:"📚",headline:"BACK TO SCHOOL",sub:"Gear up for less",colors:"Navy blue, bright red, warm yellow, white, forest green",mood:"Clean, smart, energetic, youthful",elements:"Geometric patterns, clean lines, academic motifs, notebook textures",offer:"30% off essentials"},
  {id:"halloween",name:"Halloween",emoji:"🎃",headline:"HALLOWEEN SALE",sub:"Scary good deals",colors:"Black, burnt orange, deep purple, neon green, dark red",mood:"Spooky, bold, playful-dark, mysterious",elements:"Pumpkins, bats, spider webs, fog, eerie glow, dripping text",offer:"35% off — tricks and treats"},
  {id:"bf",name:"Black Friday",emoji:"🖤",headline:"BLACK FRIDAY",sub:"Biggest sale of the year",colors:"Pure black, gold, white, red accents",mood:"Premium, urgent, luxurious, bold",elements:"Bold slashed typography, gold foil, price tags, luxury feel, dark backgrounds",offer:"Up to 70% off everything"},
  {id:"cm",name:"Cyber Monday",emoji:"💻",headline:"CYBER MONDAY",sub:"Online exclusive deals",colors:"Electric blue, neon cyan, dark navy, white, purple glow",mood:"Tech, futuristic, digital, sleek",elements:"Pixel patterns, neon glow, circuit lines, digital grid, glitch effects",offer:"Extra 20% off online"},
  {id:"xmas",name:"Christmas",emoji:"🎄",headline:"CHRISTMAS SALE",sub:"'Tis the season to save",colors:"Deep red, forest green, gold, snow white, silver",mood:"Festive, warm, traditional, cozy",elements:"Snowflakes, pine branches, gift boxes, gold ornaments, warm lighting, ribbons",offer:"Holiday special — up to 50% off"},
  {id:"ny",name:"New Year",emoji:"🎆",headline:"NEW YEAR SALE",sub:"New year, new deals",colors:"Midnight blue, gold, champagne, silver, white",mood:"Celebratory, fresh start, elegant, sparkling",elements:"Confetti, fireworks, champagne bubbles, clock motifs, glitter",offer:"New Year — up to 40% off"},
  {id:"mothers",name:"Mother's Day",emoji:"💐",headline:"MOTHER'S DAY",sub:"She deserves the best",colors:"Soft blush, dusty rose, sage green, cream, gold",mood:"Elegant, warm, loving, premium",elements:"Flowers, soft textures, gift wrapping, botanical elements, watercolor washes",offer:"20% off gifts for mom"},
  {id:"fathers",name:"Father's Day",emoji:"👔",headline:"FATHER'S DAY",sub:"Deals Dad will love",colors:"Navy, charcoal, tan, forest green, white",mood:"Masculine, refined, warm, classic",elements:"Clean lines, leather textures, classic patterns, minimal layouts",offer:"25% off for Dad"},
  {id:"custom",name:"Custom Theme",emoji:"🎨",headline:"",sub:"",colors:"",mood:"",elements:"",offer:""},
];

const SIZES=[
  {key:"original",label:"Original Size",sub:"Same as uploaded",ratio:"original"},
  {key:"1080x1080",label:"1080×1080",sub:"Square 1:1",ratio:"1:1"},
  {key:"1080x1350",label:"1080×1350",sub:"Portrait 4:5",ratio:"4:5"},
  {key:"1080x1920",label:"1080×1920",sub:"Story 9:16",ratio:"9:16"},
];

const MODELS=[
  {key:"gemini-2.5-flash-image",label:"Gemini Flash",price:0.039,desc:"Uses original as reference",type:"gemini"},
  {key:"imagen-4.0-generate-001",label:"Imagen 4",price:0.04,desc:"Best quality, prompt only",type:"imagen"},
];

const SYSTEM=`You are an expert ad creative director. You analyze promotional static ads and generate precise image generation prompts to recreate them with a new campaign theme.

For EACH uploaded ad, you must:
1. Describe the EXACT layout structure (where text sits, where product sits, background treatment, any graphic elements, split sections, overlays)
2. Identify ALL text content (headlines, subheadlines, offer text, CTAs, fine print)
3. Note the visual style (color scheme, typography style, photography style, mood)
4. Note product placement and any specific product details visible

Then generate a NEW prompt that keeps the EXACT same layout structure but swaps:
- All promotional text to the new theme's messaging
- Color palette to the new theme's palette
- Seasonal/thematic elements to the new theme's elements
- Mood and energy to match the new theme

The layout, product placement, composition structure, and typography hierarchy must stay the same. Only the theme changes.

CRITICAL: Each prompt must be 100% self-contained. Start with "Use the attached image as layout reference. Recreate this EXACT layout structure but transform it to [NEW THEME]."

Output ONLY valid JSON:
{
  "ads": [
    {
      "index": 0,
      "original_description": "Detailed description of what the original ad looks like — layout, text, colors, product, composition",
      "original_text": {"headline": "", "subheadline": "", "offer": "", "cta": "", "other": ""},
      "new_text": {"headline": "", "subheadline": "", "offer": "", "cta": "", "other": ""},
      "transformation_prompt": "Use the attached image as layout reference. Recreate this EXACT layout structure but transform it to [THEME]. [FULL DETAILED PROMPT with new colors, new text content, new seasonal elements, same layout]. [ASPECT_RATIO] aspect ratio."
    }
  ]
}`;

// ═══ IMAGE UTILS ═══
function compressImage(file, maxSize=900) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let w = img.width, h = img.height;
        if (w > maxSize || h > maxSize) { const r = Math.min(maxSize/w, maxSize/h); w = Math.round(w*r); h = Math.round(h*r); }
        canvas.width = w; canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        resolve({ base64: canvas.toDataURL("image/jpeg",0.75).split(",")[1], mimeType: "image/jpeg", preview: canvas.toDataURL("image/jpeg",0.4), name: file.name, width: img.width, height: img.height });
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// ═══ UI ═══
function Btn({children,onClick,v="sec",s="md",disabled,full}){const vs={pri:{bg:C.accent,c:"#fff",b:"none"},sec:{bg:C.surface3,c:C.text,b:`1px solid ${C.border}`},ghost:{bg:"transparent",c:C.textSec,b:"none"},danger:{bg:C.red+"18",c:C.red,b:`1px solid ${C.red}30`}};const ss={sm:{p:"6px 14px",f:12},md:{p:"10px 20px",f:14},lg:{p:"14px 28px",f:15}};const vv=vs[v]||vs.sec,sz=ss[s]||ss.md;return <button onClick={onClick} disabled={disabled} style={{padding:sz.p,fontSize:sz.f,fontFamily:"inherit",fontWeight:500,borderRadius:10,cursor:disabled?"default":"pointer",opacity:disabled?.35:1,transition:"all .2s",width:full?"100%":"auto",display:"inline-flex",alignItems:"center",justifyContent:"center",gap:8,background:vv.bg,color:vv.c,border:vv.b}}>{children}</button>;}
function Inp({label,value,onChange,placeholder,textarea,rows=2,compact}){const sh={width:"100%",fontFamily:"inherit",fontSize:14,color:C.text,background:C.surface2,border:`1px solid ${C.border}`,borderRadius:10,padding:compact?"8px 12px":"12px 16px",outline:"none"};return <div style={{marginBottom:compact?8:12}}>{label&&<label style={{display:"block",fontSize:12,fontWeight:500,color:C.textSec,marginBottom:6}}>{label}</label>}{textarea?<textarea value={value||""} onChange={e=>onChange(e.target.value)} placeholder={placeholder} rows={rows} style={{...sh,resize:"vertical",lineHeight:1.5}} onFocus={e=>e.target.style.borderColor=C.accent} onBlur={e=>e.target.style.borderColor=C.border}/>:<input value={value||""} onChange={e=>onChange(e.target.value)} placeholder={placeholder} style={sh} onFocus={e=>e.target.style.borderColor=C.accent} onBlur={e=>e.target.style.borderColor=C.border}/>}</div>;}
function Pill({children,color,active,onClick}){const a=active!==undefined?active:true;return <button onClick={onClick} style={{fontSize:11,fontWeight:600,padding:"4px 12px",borderRadius:16,cursor:onClick?"pointer":"default",transition:"all .15s",fontFamily:"inherit",background:a?(color||C.accent)+"15":"transparent",color:a?(color||C.accent):C.textDim,border:`1px solid ${a?(color||C.accent)+"40":C.border}`,whiteSpace:"nowrap"}}>{children}</button>;}
function ProgressRing({progress,size=48}){const r=(size-4)/2;const circ=2*Math.PI*r;const off=circ-(progress/100)*circ;return <svg width={size} height={size} style={{transform:"rotate(-90deg)"}}><circle cx={size/2} cy={size/2} r={r} fill="none" stroke={C.surface3} strokeWidth="4"/><circle cx={size/2} cy={size/2} r={r} fill="none" stroke={C.accent} strokeWidth="4" strokeDasharray={circ} strokeDashoffset={off} strokeLinecap="round" style={{transition:"stroke-dashoffset .3s"}}/></svg>;}

// ═══ MAIN APP ═══
export default function App() {
  const [step, setStep] = useState("upload"); // upload, theme, review, generating, gallery
  const [uploads, setUploads] = useState([]);
  const [theme, setTheme] = useState(null);
  const [customTheme, setCustomTheme] = useState({ headline:"", sub:"", colors:"", mood:"", elements:"", offer:"" });
  const [selectedSizes, setSelectedSizes] = useState(["original"]);
  const [model, setModel] = useState(MODELS[0].key);
  const [analysis, setAnalysis] = useState(null);
  const [results, setResults] = useState([]);
  const [progress, setProgress] = useState({ current: 0, total: 0, errors: 0 });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);
  const abortRef = useRef(false);

  const modelInfo = MODELS.find(m => m.key === model) || MODELS[0];
  const activeTheme = theme?.id === "custom" ? { ...theme, ...customTheme } : theme;
  const totalImages = uploads.length * selectedSizes.length;

  const handleFiles = async (files) => {
    const processed = [];
    for (const file of files) {
      if (file.type.startsWith("image/") && uploads.length + processed.length < 10) {
        processed.push(await compressImage(file));
      }
    }
    setUploads(prev => [...prev, ...processed].slice(0, 10));
  };

  const removeUpload = (i) => setUploads(prev => prev.filter((_, idx) => idx !== i));

  const toggleSize = (key) => {
    if (selectedSizes.includes(key)) { if (selectedSizes.length > 1) setSelectedSizes(prev => prev.filter(s => s !== key)); }
    else setSelectedSizes(prev => [...prev, key]);
  };

  // STEP 2: Analyze all uploads + generate transformation prompts
  const runAnalysis = async () => {
    if (!activeTheme || uploads.length === 0) return;
    setIsAnalyzing(true); setError(null); setStep("review");

    const themeDesc = `Theme: ${activeTheme.name}
Headline: ${activeTheme.headline || "TBD"}
Subheadline: ${activeTheme.sub || "TBD"}
Color palette: ${activeTheme.colors || "TBD"}
Mood: ${activeTheme.mood || "TBD"}
Seasonal elements: ${activeTheme.elements || "TBD"}
Offer text: ${activeTheme.offer || "TBD"}`;

    const content = [];
    uploads.forEach((img, i) => {
      content.push({ type: "image", source: { type: "base64", media_type: img.mimeType, data: img.base64 } });
      content.push({ type: "text", text: `[AD ${i + 1} of ${uploads.length}]` });
    });
    content.push({ type: "text", text: `Analyze each of the ${uploads.length} uploaded promotional ads and generate transformation prompts for the following new theme:\n\n${themeDesc}\n\nGenerate one entry per ad. Keep the EXACT layout structure of each original but transform all text, colors, and seasonal elements to match the new theme. Use [ASPECT_RATIO] as a placeholder in each prompt.` });

    try {
      const res = await fetch("/api/analyze", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 16000, system: SYSTEM, messages: [{ role: "user", content }] }),
      });
      const data = await res.json();
      if (data.error) throw new Error(typeof data.error === "string" ? data.error : data.error.message);
      let text = (data.content?.[0]?.text || "").replace(/```json|```/g, "").trim();
      let parsed;
      try { parsed = JSON.parse(text); } catch(e) {
        let f = text; const ob=(f.match(/{/g)||[]).length,cb=(f.match(/}/g)||[]).length;
        for(let i=0;i<ob-cb;i++) f+="}"; const oq=(f.match(/\[/g)||[]).length,cq=(f.match(/\]/g)||[]).length;
        for(let i=0;i<oq-cq;i++) f+="]"; parsed = JSON.parse(f);
      }
      setAnalysis(parsed);
    } catch (e) { setError(e.message); setStep("theme"); }
    setIsAnalyzing(false);
  };

  // STEP 3: Generate all images
  const runGeneration = async () => {
    if (!analysis?.ads) return;
    setIsGenerating(true); setError(null); setStep("generating");
    abortRef.current = false;

    const jobs = [];
    for (const ad of analysis.ads) {
      for (const sizeKey of selectedSizes) {
        const sizeOpt = SIZES.find(s => s.key === sizeKey);
        let ratio = sizeOpt.ratio;
        if (ratio === "original" && uploads[ad.index]) {
          const w = uploads[ad.index].width, h = uploads[ad.index].height;
          const r = w / h;
          if (r > 1.1) ratio = "16:9";
          else if (r > 0.9) ratio = "1:1";
          else if (r > 0.7) ratio = "4:5";
          else ratio = "9:16";
        }
        const prompt = (ad.transformation_prompt || "").replace(/\[ASPECT_RATIO\]/g, ratio);
        jobs.push({ ...ad, sizeKey, sizeLabel: sizeOpt.label, ratio, prompt, originalIndex: ad.index });
      }
    }

    setProgress({ current: 0, total: jobs.length, errors: 0 });
    setResults([]);

    let errors = 0;
    for (let i = 0; i < jobs.length; i++) {
      if (abortRef.current) break;
      const job = jobs[i];
      setProgress(p => ({ ...p, current: i + 1 }));

      try {
        const images = [];
        // Pass original ad as reference for Gemini
        if (modelInfo.type === "gemini" && uploads[job.originalIndex]) {
          images.push({ base64: uploads[job.originalIndex].base64, mimeType: uploads[job.originalIndex].mimeType });
        }
        const res = await fetch("/api/generate", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: job.prompt, images, model, modelType: modelInfo.type }),
        });
        const data = await res.json();
        if (data.error) { errors++; setProgress(p => ({ ...p, errors })); setResults(prev => [...prev, { ...job, image: null, error: typeof data.error === "string" ? data.error : data.error.message }]); }
        else { setResults(prev => [...prev, { ...job, image: data.image, mimeType: data.mimeType, error: null }]); }
      } catch (e) { errors++; setProgress(p => ({ ...p, errors })); setResults(prev => [...prev, { ...job, image: null, error: e.message }]); }

      if (i < jobs.length - 1) await new Promise(r => setTimeout(r, 2500));
    }
    setIsGenerating(false); setStep("gallery");
  };

  const downloadImage = (item) => {
    if (!item.image) return;
    const a = document.createElement("a");
    a.href = "data:" + (item.mimeType || "image/png") + ";base64," + item.image;
    a.download = `${activeTheme?.name?.replace(/\s+/g,"-") || "promo"}-ad${item.originalIndex+1}-${item.sizeKey}.png`;
    a.click();
  };
  const downloadAll = () => { results.filter(r => r.image).forEach((item, i) => setTimeout(() => downloadImage(item), i * 300)); };

  const reset = () => {
    abortRef.current = true; setStep("upload"); setUploads([]); setTheme(null);
    setCustomTheme({ headline:"", sub:"", colors:"", mood:"", elements:"", offer:"" });
    setSelectedSizes(["original"]); setAnalysis(null); setResults([]); setError(null);
  };

  const successCount = results.filter(r => r.image).length;

  return (
    <div style={{ background: C.bg, minHeight: "100vh", color: C.text }}>
      <style>{css}</style>

      <nav style={{ position: "sticky", top: 0, zIndex: 100, background: "rgba(0,0,0,.72)", backdropFilter: "blur(20px) saturate(180%)", borderBottom: `1px solid ${C.border}`, padding: "0 28px" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", height: 52, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>Promo Transformer</span>
            <span style={{ fontSize: 12, color: C.textDim }}>D-DOUBLEU MEDIA</span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {successCount > 0 && <Btn v="pri" s="sm" onClick={downloadAll}>Download All ({successCount})</Btn>}
            {step !== "upload" && <Btn v="ghost" s="sm" onClick={reset}>Reset</Btn>}
          </div>
        </div>
      </nav>

      {error && <div style={{ background: C.red + "10", borderBottom: `1px solid ${C.red}25`, padding: "10px 28px" }}><div style={{ maxWidth: 1000, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ fontSize: 13, color: C.red }}>{error}</span><Btn v="ghost" s="sm" onClick={() => setError(null)}>Dismiss</Btn></div></div>}

      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "36px 28px" }}>

        {/* ═══ STEP 1: UPLOAD ═══ */}
        {step === "upload" && (
          <div className="fi">
            <h1 style={{ fontSize: 36, fontWeight: 700, letterSpacing: "-.03em", marginBottom: 4 }}>Transform promo ads</h1>
            <p style={{ fontSize: 15, color: C.textSec, marginBottom: 28 }}>Upload 1-10 past promotional statics. We'll recreate each one with your new campaign theme.</p>

            <div onClick={() => fileRef.current?.click()} style={{
              border: `2px dashed ${uploads.length > 0 ? C.accent + "40" : C.border}`, borderRadius: 20,
              padding: uploads.length > 0 ? 20 : 60, textAlign: "center", cursor: "pointer",
              background: C.surface2, transition: "all .2s", marginBottom: 20,
            }}
              onDragOver={e => { e.preventDefault(); e.currentTarget.style.borderColor = C.accent; }}
              onDragLeave={e => { e.currentTarget.style.borderColor = uploads.length > 0 ? C.accent + "40" : C.border; }}
              onDrop={e => { e.preventDefault(); e.currentTarget.style.borderColor = uploads.length > 0 ? C.accent + "40" : C.border; handleFiles(Array.from(e.dataTransfer.files)); }}
            >
              <input ref={fileRef} type="file" accept="image/*" multiple style={{ display: "none" }} onChange={e => handleFiles(Array.from(e.target.files))} />

              {uploads.length === 0 ? (
                <div>
                  <div style={{ fontSize: 36, marginBottom: 12 }}>📸</div>
                  <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>Drop your promo statics here</div>
                  <div style={{ fontSize: 13, color: C.textDim }}>or click to browse · 1-10 images · JPG, PNG, WebP</div>
                </div>
              ) : (
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
                  {uploads.map((img, i) => (
                    <div key={i} style={{ position: "relative", borderRadius: 12, overflow: "hidden", border: `1px solid ${C.border}` }}>
                      <img src={img.preview} alt="" style={{ height: 140, width: "auto", display: "block" }} />
                      <button onClick={(e) => { e.stopPropagation(); removeUpload(i); }} style={{
                        position: "absolute", top: 6, right: 6, width: 22, height: 22, borderRadius: 11,
                        background: C.red, color: "#fff", border: `2px solid ${C.card}`, fontSize: 11,
                        cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700
                      }}>×</button>
                      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "4px 8px", background: "rgba(0,0,0,.7)", fontSize: 10, color: C.textSec }}>Ad {i + 1}</div>
                    </div>
                  ))}
                  {uploads.length < 10 && (
                    <div style={{ height: 140, width: 100, borderRadius: 12, border: `2px dashed ${C.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, color: C.textDim }}>+</div>
                  )}
                </div>
              )}
            </div>

            {uploads.length > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 14, color: C.textSec }}>{uploads.length} ad{uploads.length > 1 ? "s" : ""} uploaded</span>
                <Btn v="pri" s="lg" onClick={() => setStep("theme")}>Choose New Theme</Btn>
              </div>
            )}
          </div>
        )}

        {/* ═══ STEP 2: THEME ═══ */}
        {step === "theme" && (
          <div className="fi">
            <h2 style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-.03em", marginBottom: 4 }}>What's the new campaign?</h2>
            <p style={{ fontSize: 14, color: C.textSec, marginBottom: 24 }}>Pick a preset or create a custom theme. Each uploaded ad will be recreated in this style.</p>

            {/* Uploaded previews */}
            <div style={{ display: "flex", gap: 6, marginBottom: 24, overflowX: "auto", paddingBottom: 4 }}>
              {uploads.map((img, i) => (
                <div key={i} style={{ borderRadius: 8, overflow: "hidden", border: `1px solid ${C.border}`, flexShrink: 0 }}>
                  <img src={img.preview} alt="" style={{ height: 60, width: "auto", display: "block" }} />
                </div>
              ))}
            </div>

            {/* Theme Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 8, marginBottom: 24 }}>
              {THEMES.map(t => {
                const active = theme?.id === t.id;
                return (
                  <button key={t.id} onClick={() => setTheme(t)} style={{
                    background: active ? C.accent + "10" : C.card, borderRadius: 14, padding: 16,
                    border: `2px solid ${active ? C.accent : C.border}`, cursor: "pointer",
                    textAlign: "left", fontFamily: "inherit", transition: "all .2s",
                  }}>
                    <div style={{ fontSize: 24, marginBottom: 8 }}>{t.emoji}</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: active ? C.text : C.textSec }}>{t.name}</div>
                    {t.id !== "custom" && <div style={{ fontSize: 11, color: C.textDim, marginTop: 4 }}>{t.offer}</div>}
                  </button>
                );
              })}
            </div>

            {/* Custom fields */}
            {theme?.id === "custom" && (
              <div style={{ background: C.card, borderRadius: 16, padding: 20, border: `1px solid ${C.border}`, marginBottom: 24 }}>
                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>Custom Theme</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 12px" }}>
                  <Inp label="Headline" value={customTheme.headline} onChange={v => setCustomTheme(p => ({ ...p, headline: v }))} placeholder="SUMMER SALE" compact />
                  <Inp label="Subheadline" value={customTheme.sub} onChange={v => setCustomTheme(p => ({ ...p, sub: v }))} placeholder="Hot deals, cool savings" compact />
                </div>
                <Inp label="Color Palette" value={customTheme.colors} onChange={v => setCustomTheme(p => ({ ...p, colors: v }))} placeholder="Coral, ocean blue, sunny yellow, white" compact />
                <Inp label="Mood / Energy" value={customTheme.mood} onChange={v => setCustomTheme(p => ({ ...p, mood: v }))} placeholder="Energetic, bright, tropical" compact />
                <Inp label="Visual Elements" value={customTheme.elements} onChange={v => setCustomTheme(p => ({ ...p, elements: v }))} placeholder="Sun rays, palm leaves, water droplets" compact />
                <Inp label="Offer Text" value={customTheme.offer} onChange={v => setCustomTheme(p => ({ ...p, offer: v }))} placeholder="Up to 50% off" compact />
              </div>
            )}

            {/* Sizes */}
            {theme && (
              <>
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Output Sizes</div>
                  <p style={{ fontSize: 12, color: C.textDim, marginBottom: 10 }}>Each ad × each selected size. "Original" matches the uploaded aspect ratio.</p>
                  <div style={{ display: "flex", gap: 8 }}>
                    {SIZES.map(s => {
                      const active = selectedSizes.includes(s.key);
                      return <button key={s.key} onClick={() => toggleSize(s.key)} style={{
                        flex: 1, padding: "12px 8px", borderRadius: 12, cursor: "pointer", fontFamily: "inherit",
                        background: active ? C.accent + "10" : C.surface2, border: `2px solid ${active ? C.accent : C.border}`,
                        display: "flex", flexDirection: "column", alignItems: "center", gap: 4, transition: "all .2s",
                      }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: active ? C.text : C.textSec }}>{s.label}</div>
                        <div style={{ fontSize: 10, color: C.textDim }}>{s.sub}</div>
                      </button>;
                    })}
                  </div>
                </div>

                {/* Model */}
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Model</div>
                  <div style={{ display: "flex", gap: 6 }}>
                    {MODELS.map(m => (
                      <button key={m.key} onClick={() => setModel(m.key)} style={{
                        padding: "10px 16px", borderRadius: 10, cursor: "pointer", fontFamily: "inherit",
                        background: model === m.key ? C.accent + "15" : C.surface2,
                        border: `1.5px solid ${model === m.key ? C.accent : C.border}`, transition: "all .2s",
                      }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: model === m.key ? C.text : C.textSec }}>{m.label}</div>
                        <div style={{ fontSize: 10, color: C.textDim }}>${m.price}/img · {m.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Summary */}
                <div style={{ background: C.accent + "08", borderRadius: 16, padding: 20, border: `1px solid ${C.accent}20`, marginBottom: 20 }}>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{uploads.length} ads × {selectedSizes.length} size{selectedSizes.length > 1 ? "s" : ""} = {totalImages} images</div>
                  <div style={{ fontSize: 13, color: C.textSec, marginTop: 4 }}>Theme: {activeTheme?.name} · Est: ${(totalImages * modelInfo.price).toFixed(2)}</div>
                </div>

                <Btn v="pri" s="lg" onClick={runAnalysis} disabled={isAnalyzing}>
                  {isAnalyzing ? "Analyzing..." : "Analyze & Preview"}
                </Btn>
              </>
            )}
          </div>
        )}

        {/* ═══ REVIEW ═══ */}
        {step === "review" && (
          <div className="fi">
            {isAnalyzing ? (
              <div style={{ textAlign: "center", padding: "80px 20px" }}>
                <ProgressRing progress={45} size={64} />
                <h2 style={{ fontSize: 22, fontWeight: 600, marginTop: 20, marginBottom: 8 }}>Analyzing {uploads.length} ads</h2>
                <p style={{ fontSize: 14, color: C.textSec, animation: "pulse 2s infinite" }}>Claude is studying each layout and generating {activeTheme?.name} transformation prompts...</p>
                <p style={{ fontSize: 13, color: C.textDim, marginTop: 6 }}>15-30 seconds</p>
              </div>
            ) : analysis?.ads && (
              <div>
                <h2 style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-.03em", marginBottom: 4 }}>Preview transformations</h2>
                <p style={{ fontSize: 14, color: C.textSec, marginBottom: 20 }}>Claude analyzed each ad. Review what changes before generating.</p>

                {analysis.ads.map((ad, i) => (
                  <div key={i} style={{ background: C.card, borderRadius: 16, border: `1px solid ${C.border}`, marginBottom: 12, overflow: "hidden" }}>
                    <div style={{ display: "flex" }}>
                      {/* Original */}
                      <div style={{ width: 160, flexShrink: 0, borderRight: `1px solid ${C.border}` }}>
                        {uploads[ad.index] && <img src={uploads[ad.index].preview} alt="" style={{ width: "100%", display: "block" }} />}
                      </div>
                      {/* Transformation */}
                      <div style={{ flex: 1, padding: 16 }}>
                        <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 8 }}>
                          <Pill color={C.teal}>Ad {ad.index + 1}</Pill>
                          <span style={{ fontSize: 11, color: C.textDim }}>→</span>
                          <Pill color={C.accent}>{activeTheme?.name}</Pill>
                        </div>

                        {/* Text Changes */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 10 }}>
                          <div>
                            <div style={{ fontSize: 10, fontWeight: 600, color: C.red, marginBottom: 4 }}>OLD TEXT</div>
                            {ad.original_text?.headline && <div style={{ fontSize: 12, color: C.textSec }}>{ad.original_text.headline}</div>}
                            {ad.original_text?.offer && <div style={{ fontSize: 11, color: C.textDim }}>{ad.original_text.offer}</div>}
                            {ad.original_text?.cta && <div style={{ fontSize: 11, color: C.textDim }}>{ad.original_text.cta}</div>}
                          </div>
                          <div>
                            <div style={{ fontSize: 10, fontWeight: 600, color: C.green, marginBottom: 4 }}>NEW TEXT</div>
                            {ad.new_text?.headline && <div style={{ fontSize: 12, color: C.text, fontWeight: 600 }}>{ad.new_text.headline}</div>}
                            {ad.new_text?.offer && <div style={{ fontSize: 11, color: C.accent }}>{ad.new_text.offer}</div>}
                            {ad.new_text?.cta && <div style={{ fontSize: 11, color: C.teal }}>{ad.new_text.cta}</div>}
                          </div>
                        </div>

                        <div style={{ fontSize: 11, color: C.textDim, lineHeight: 1.4 }}>{ad.original_description?.substring(0, 150)}...</div>
                      </div>
                    </div>
                  </div>
                ))}

                <div style={{ background: C.accent + "08", borderRadius: 16, padding: 20, border: `1px solid ${C.accent}20`, marginTop: 20, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700 }}>{analysis.ads.length} ads × {selectedSizes.length} size{selectedSizes.length > 1 ? "s" : ""} = {analysis.ads.length * selectedSizes.length} images</div>
                    <div style={{ fontSize: 13, color: C.textSec }}>Est: ${(analysis.ads.length * selectedSizes.length * modelInfo.price).toFixed(2)}</div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <Btn v="sec" onClick={() => setStep("theme")}>Back</Btn>
                    <Btn v="pri" s="lg" onClick={runGeneration}>Generate {analysis.ads.length * selectedSizes.length} Images</Btn>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ═══ GENERATING / GALLERY ═══ */}
        {(step === "generating" || step === "gallery") && (
          <div className="fi">
            {isGenerating && (
              <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 24, padding: "20px 24px", background: C.card, borderRadius: 16, border: `1px solid ${C.border}` }}>
                <ProgressRing progress={Math.round((progress.current / progress.total) * 100)} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 600 }}>Generating {progress.current} of {progress.total}</div>
                  <div style={{ fontSize: 13, color: C.textSec }}>{progress.errors > 0 ? progress.errors + " failed · " : ""}Images appear as they complete</div>
                </div>
                <Btn v="danger" s="sm" onClick={() => { abortRef.current = true; }}>Stop</Btn>
              </div>
            )}

            {!isGenerating && step === "gallery" && (
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-.03em", marginBottom: 4 }}>{successCount} images transformed</h2>
                <p style={{ fontSize: 14, color: C.textSec }}>Click any image to download. {activeTheme?.name} theme applied.</p>
              </div>
            )}

            {/* Results grid — grouped by original ad */}
            {results.length > 0 && (
              <div>
                {[...new Set(results.map(r => r.originalIndex))].sort((a, b) => a - b).map(idx => {
                  const group = results.filter(r => r.originalIndex === idx);
                  return (
                    <div key={idx} style={{ marginBottom: 24 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                        {uploads[idx] && <img src={uploads[idx].preview} alt="" style={{ height: 48, borderRadius: 8, border: `1px solid ${C.border}` }} />}
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 600 }}>Ad {idx + 1}</div>
                          <div style={{ fontSize: 11, color: C.textDim }}>{group.filter(g => g.image).length}/{group.length} generated</div>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                        {group.map((item, gi) => (
                          <div key={gi} onClick={() => item.image && downloadImage(item)} style={{
                            width: 260, borderRadius: 14, overflow: "hidden", background: C.card, border: `1px solid ${C.border}`,
                            cursor: item.image ? "pointer" : "default", transition: "transform .15s",
                          }}
                            onMouseEnter={e => { if (item.image) e.currentTarget.style.transform = "scale(1.02)"; }}
                            onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
                          >
                            {item.image ? (
                              <img src={"data:" + (item.mimeType || "image/png") + ";base64," + item.image} alt="" style={{ width: "100%", display: "block" }} />
                            ) : item.error ? (
                              <div style={{ width: "100%", height: 180, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, background: C.red + "06" }}>
                                <div style={{ textAlign: "center" }}><div style={{ fontSize: 12, color: C.red, fontWeight: 600 }}>Failed</div><div style={{ fontSize: 10, color: C.textDim, marginTop: 4 }}>{item.error.substring(0, 60)}</div></div>
                              </div>
                            ) : (
                              <div style={{ width: "100%", height: 180, display: "flex", alignItems: "center", justifyContent: "center", background: C.surface2 }}>
                                <span style={{ fontSize: 12, color: C.accent, animation: "pulse 1.5s infinite" }}>Generating...</span>
                              </div>
                            )}
                            <div style={{ padding: "10px 12px" }}>
                              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                                <Pill color={C.teal}>{item.sizeLabel}</Pill>
                                <span style={{ fontSize: 10, color: C.textDim }}>{item.ratio}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <footer style={{ padding: "24px 28px", textAlign: "center", marginTop: 40 }}>
        <p style={{ fontSize: 12, color: C.textDim }}>Promo Transformer · D-DOUBLEU MEDIA</p>
      </footer>
    </div>
  );
}
