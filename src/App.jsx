import { useState, useMemo, useEffect, useRef } from "react";

const EXCHANGE_RATE = 468;
const FL_SALES_TAX_RATE = 0.06;

const LABELS = {
  en: {
    header: "Import Cost Calculator",
    subtitle: "Florida → Costa Rica",
    tagline: "Full landed-cost breakdown for vehicle imports",
    inputLabel: "Vehicle Purchase Price (USD)",
    totalLabel: "Total Landed Cost",
    totalColones: "Total Landed Cost in Colones",
    addedLabel: "Added to Vehicle",
    increaseLabel: "Cost Increase",
    crTaxLabel: "CR Tax Portion",
    breakdownTitle: "Cost Breakdown",
    distributionTitle: "Cost Distribution",
    byCategoryTitle: "By Category",
    taxTitle: "Tax Breakdown",
    crTaxCalc: "CR Import Tax Calculation",
    vehiclePrice: "Vehicle Purchase Price",
    flTax: "Florida Sales Tax (6%)",
    shippingLogistics: "Shipping & Logistics",
    shipJax: "Shipping to Jacksonville",
    oceanFreight: "Ocean Freight to CR",
    insurance: "Shipping Insurance",
    inCountry: "In-Country Fees",
    customs: "Customs / Rafa",
    storage: "Port Storage",
    marchamo: "Marchamo (Registration)",
    repairs: "Misc Repairs",
    importTax: "Import Tax",
    crImportTax: "CR Import Tax",
    grandTotal: "Grand Total",
    ofVehicle: "of Vehicle Price",
    totalShipping: "Total Shipping",
    costStack: "Cost Stack Summary",
    taxes: "Taxes (FL + CR)",
    feesRepairs: "Fees & Repairs",
    shippingTotal: "Shipping Total",
    feesStorage: "Fees & Storage",
    registration: "Registration",
    becomes: "becomes...",
    buyFL: "Buy in FL",
    landedCR: "Landed in CR",
    footer: "Estimates for planning purposes only",
    vehicle: "Vehicle",
    rate: "Rate",
  },
  es: {
    header: "Calculadora de Importación",
    subtitle: "Florida → Costa Rica",
    tagline: "Desglose completo del costo de importación de vehículos",
    inputLabel: "Precio de Compra del Vehículo (USD)",
    totalLabel: "Costo Total de Importación",
    totalColones: "Costo Total en Colones",
    addedLabel: "Agregado al Vehículo",
    increaseLabel: "Aumento de Costo",
    crTaxLabel: "Impuesto CR",
    breakdownTitle: "Desglose de Costos",
    distributionTitle: "Distribución de Costos",
    byCategoryTitle: "Por Categoría",
    taxTitle: "Desglose de Impuestos",
    crTaxCalc: "Cálculo del Impuesto de Importación",
    vehiclePrice: "Precio de Compra",
    flTax: "Impuesto FL (6%)",
    shippingLogistics: "Envío y Logística",
    shipJax: "Envío a Jacksonville",
    oceanFreight: "Flete Marítimo a CR",
    insurance: "Seguro de Envío",
    inCountry: "Gastos en Costa Rica",
    customs: "Aduanas / Rafa",
    storage: "Almacenaje en Puerto",
    marchamo: "Marchamo (Registro)",
    repairs: "Reparaciones Varias",
    importTax: "Impuesto de Importación",
    crImportTax: "Impuesto de Importación CR",
    grandTotal: "Total General",
    ofVehicle: "del Precio del Vehículo",
    totalShipping: "Envío Total",
    costStack: "Resumen de Costos",
    taxes: "Impuestos (FL + CR)",
    feesRepairs: "Gastos y Reparaciones",
    shippingTotal: "Envío Total",
    feesStorage: "Gastos y Almacenaje",
    registration: "Registro",
    becomes: "se convierte en...",
    buyFL: "Compra en FL",
    landedCR: "Costo en CR",
    footer: "Estimaciones solo para fines de planificación",
    vehicle: "Vehículo",
    rate: "Tipo de cambio",
  },
};

const C = {
  accent: "#0EA573",
  accentLight: "#E8F9F1",
  accentMid: "#B6EDCF",
  purple: "#6C5CE7",
  coral: "#FF6B6B",
  amber: "#F59E0B",
  blue: "#3B82F6",
  blueLight: "#EFF6FF",
  bg: "#F6F8FA",
  card: "#FFFFFF",
  border: "#E2E8F0",
  borderLight: "#F1F5F9",
  text: "#1E293B",
  textMid: "#475569",
  textDim: "#94A3B8",
};

const PIE = ["#0EA573","#3B82F6","#6C5CE7","#FF6B6B","#F59E0B","#EC4899","#14B8A6","#8B5CF6","#10B981","#F97316"];

function fmt(n, col) {
  if (col) return "₡" + new Intl.NumberFormat("es-CR",{minimumFractionDigits:0,maximumFractionDigits:0}).format(Math.round(n * EXCHANGE_RATE));
  return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",minimumFractionDigits:0,maximumFractionDigits:0}).format(n);
}

function Donut({ segments, total, centerLabel, col }) {
  const sz=200, st=28, r=(sz-st)/2, circ=2*Math.PI*r;
  let off=0;
  return (
    <svg viewBox={`0 0 ${sz} ${sz}`} width={sz} height={sz}>
      <circle cx={sz/2} cy={sz/2} r={r} fill="none" stroke={C.borderLight} strokeWidth={st}/>
      {segments.map((s,i)=>{const p=total>0?s.value/total:0,d=p*circ,o=-off;off+=d;
        return <circle key={i} cx={sz/2} cy={sz/2} r={r} fill="none" stroke={s.color} strokeWidth={st}
          strokeDasharray={`${d} ${circ-d}`} strokeDashoffset={o} strokeLinecap="butt"
          style={{transition:"all 0.6s cubic-bezier(0.4,0,0.2,1)",transform:"rotate(-90deg)",transformOrigin:"center"}}/>;
      })}
      <text x={sz/2} y={sz/2-6} textAnchor="middle" fill={C.text} fontSize="16" fontWeight="700" fontFamily="'DM Sans',sans-serif">{fmt(total,col)}</text>
      <text x={sz/2} y={sz/2+12} textAnchor="middle" fill={C.textDim} fontSize="9" fontFamily="'DM Sans',sans-serif">{centerLabel}</text>
    </svg>
  );
}

function Bars({ items, col }) {
  const mx=Math.max(...items.map(i=>i.value),1);
  return (
    <div style={{display:"flex",flexDirection:"column",gap:7}}>
      {items.map((item,i)=>(
        <div key={i} style={{display:"flex",alignItems:"center",gap:8}}>
          <div style={{width:105,fontSize:11,color:C.textDim,textAlign:"right",flexShrink:0}}>{item.label}</div>
          <div style={{flex:1,height:20,background:C.borderLight,borderRadius:6,overflow:"hidden"}}>
            <div style={{height:"100%",width:`${(item.value/mx)*100}%`,background:`linear-gradient(90deg,${item.color},${item.color}bb)`,borderRadius:6,transition:"width 0.8s cubic-bezier(0.4,0,0.2,1)"}}/>
          </div>
          <div style={{width:95,fontSize:11,color:C.text,fontWeight:600,fontFamily:"'DM Mono',monospace",flexShrink:0}}>{fmt(item.value,col)}</div>
        </div>
      ))}
    </div>
  );
}

function AnimN({value}){
  const[d,setD]=useState(0),ref=useRef(null);
  useEffect(()=>{let s=d;const df=value-s;if(Math.abs(df)<1){setD(value);return;}
    const t0=performance.now(),tick=(now)=>{const p=Math.min((now-t0)/500,1);setD(Math.round(s+df*(1-Math.pow(1-p,3))));if(p<1)ref.current=requestAnimationFrame(tick);};
    ref.current=requestAnimationFrame(tick);return()=>cancelAnimationFrame(ref.current);},[value]);
  return <span>{new Intl.NumberFormat("en-US").format(d)}</span>;
}

function Row({label,amount,color,indent,col}){
  return(
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"7px 0",borderBottom:`1px solid ${C.borderLight}`,paddingLeft:indent?16:0}}>
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <div style={{width:8,height:8,borderRadius:"50%",background:color}}/>
        <span style={{fontSize:13,color:indent?C.textDim:C.text}}>{label}</span>
      </div>
      <span style={{fontSize:13,fontWeight:600,color:C.text,fontFamily:"'DM Mono',monospace"}}>{fmt(amount,col)}</span>
    </div>
  );
}

function Toggle({checked,onChange}){
  return(
    <div style={{display:"inline-flex",alignItems:"center",gap:10,cursor:"pointer",userSelect:"none",padding:"8px 16px",borderRadius:12,background:C.card,border:`1px solid ${C.border}`,boxShadow:"0 1px 3px rgba(0,0,0,0.04)"}} onClick={()=>onChange(!checked)}>
      <span style={{fontSize:13,fontWeight:600,color:!checked?C.text:C.textDim,transition:"color 0.3s"}}>English 🇺🇸</span>
      <div style={{width:48,height:26,borderRadius:13,background:checked?C.accent:C.border,position:"relative",transition:"background 0.3s ease"}}>
        <div style={{width:20,height:20,borderRadius:"50%",background:"#fff",position:"absolute",top:3,left:checked?25:3,transition:"left 0.3s cubic-bezier(0.4,0,0.2,1)",boxShadow:"0 1px 4px rgba(0,0,0,0.15)"}}/>
      </div>
      <span style={{fontSize:13,fontWeight:600,color:checked?C.text:C.textDim,transition:"color 0.3s"}}>Español 🇨🇷</span>
    </div>
  );
}

export default function App(){
  const[carPrice,setCarPrice]=useState(8000);
  const[lang,setLang]=useState(false);
  const t=lang?LABELS.es:LABELS.en;
  const col=lang;

  const calc=useMemo(()=>{
    const price=Math.max(0,carPrice),flTax=price*FL_SALES_TAX_RATE,totalShipping=150+1200;
    const crTax=price*0.70+totalShipping;
    const grandTotal=price+flTax+150+1200+500+400+200+500+500+crTax;
    return{price,flTax,totalShipping,crTax,grandTotal};
  },[carPrice]);

  const donutSegs=[
    {label:t.vehiclePrice,value:calc.price,color:PIE[0]},
    {label:t.flTax,value:calc.flTax,color:PIE[1]},
    {label:t.shipJax,value:150,color:PIE[2]},
    {label:t.oceanFreight,value:1200,color:PIE[3]},
    {label:t.insurance,value:500,color:PIE[4]},
    {label:t.customs,value:400,color:PIE[5]},
    {label:t.storage,value:200,color:PIE[6]},
    {label:t.marchamo,value:500,color:PIE[7]},
    {label:t.repairs,value:500,color:PIE[8]},
    {label:t.crImportTax,value:calc.crTax,color:PIE[9]},
  ];

  const catBars=[
    {label:t.vehicle,value:calc.price,color:PIE[0]},
    {label:t.flTax,value:calc.flTax,color:PIE[1]},
    {label:t.shippingTotal,value:calc.totalShipping,color:PIE[2]},
    {label:t.feesStorage,value:1100,color:PIE[5]},
    {label:t.registration,value:500,color:PIE[7]},
    {label:t.repairs,value:500,color:PIE[8]},
    {label:t.crImportTax,value:calc.crTax,color:PIE[9]},
  ];

  const card={background:C.card,borderRadius:16,border:`1px solid ${C.border}`,padding:24,boxShadow:"0 1px 3px rgba(0,0,0,0.04)"};

  const stackItems=[
    {label:t.vehicle,value:calc.price,color:PIE[0]},
    {label:t.taxes,value:calc.flTax+calc.crTax,color:PIE[9]},
    {label:t.shippingLogistics,value:1850,color:PIE[2]},
    {label:t.feesRepairs,value:1600,color:PIE[5]},
  ];

  return(
    <div style={{minHeight:"100vh",background:C.bg,color:C.text,fontFamily:"'DM Sans',sans-serif"}}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&family=Playfair+Display:wght@700;900&display=swap" rel="stylesheet"/>

      <div style={{maxWidth:1100,margin:"0 auto",padding:"32px 20px"}}>

        {/* Header */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:16,marginBottom:28}}>
          <div>
            <div style={{fontSize:12,letterSpacing:3,color:C.accent,textTransform:"uppercase",marginBottom:6,fontWeight:600}}>🇨🇷 {t.header}</div>
            <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:36,fontWeight:900,margin:0,color:C.text}}>{t.subtitle}</h1>
            <p style={{color:C.textDim,fontSize:13,marginTop:6}}>{t.tagline} &bull; {t.rate}: $1 = ₡{EXCHANGE_RATE}</p>
          </div>
          <Toggle checked={lang} onChange={setLang}/>
        </div>

        {/* Price Input */}
        <div style={{...card,marginBottom:20,display:"flex",flexWrap:"wrap",alignItems:"center",gap:20}}>
          <div style={{flex:"1 1 280px"}}>
            <label style={{fontSize:11,color:C.textDim,textTransform:"uppercase",letterSpacing:2,display:"block",marginBottom:8}}>{t.inputLabel}</label>
            <div style={{display:"flex",alignItems:"center",gap:6}}>
              <span style={{fontSize:28,fontWeight:700,color:C.accent}}>$</span>
              <input type="number" value={carPrice} onChange={e=>setCarPrice(Number(e.target.value))}
                style={{fontSize:32,fontWeight:700,fontFamily:"'DM Mono',monospace",background:"transparent",border:"none",color:C.text,outline:"none",width:"100%",borderBottom:`2px solid ${C.accentMid}`}} min="0" step="500"/>
            </div>
          </div>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {[5000,8000,12000,18000,25000].map(p=>(
              <button key={p} onClick={()=>setCarPrice(p)} style={{
                padding:"8px 14px",borderRadius:8,fontSize:12,fontWeight:600,cursor:"pointer",transition:"all 0.2s",
                background:carPrice===p?C.accent:C.accentLight,color:carPrice===p?"#fff":C.accent,
                border:`1px solid ${carPrice===p?C.accent:C.accentMid}`,
              }}>{fmt(p,false)}</button>
            ))}
          </div>
        </div>

        {/* Grand Total */}
        <div style={{...card,marginBottom:20,textAlign:"center",background:"linear-gradient(135deg, #E8F9F1 0%, #EFF6FF 100%)",border:`1px solid ${C.accentMid}`}}>
          <div style={{fontSize:11,letterSpacing:3,color:C.accent,textTransform:"uppercase",marginBottom:4,fontWeight:600}}>{t.totalLabel}</div>
          <div style={{fontSize:44,fontWeight:900,fontFamily:"'DM Mono',monospace",color:C.text}}>
            {col?"₡":"$"}<AnimN value={col?Math.round(calc.grandTotal*EXCHANGE_RATE):calc.grandTotal}/>
          </div>
          {!col&&(
            <div style={{fontSize:16,color:C.textMid,fontFamily:"'DM Mono',monospace",marginTop:2}}>
              ₡{new Intl.NumberFormat("es-CR").format(Math.round(calc.grandTotal*EXCHANGE_RATE))}
            </div>
          )}
          <div style={{display:"flex",justifyContent:"center",gap:32,marginTop:14,flexWrap:"wrap"}}>
            <div>
              <div style={{fontSize:10,color:C.textDim}}>{t.addedLabel}</div>
              <div style={{fontSize:16,fontWeight:700,color:C.coral,fontFamily:"'DM Mono',monospace"}}>+{fmt(calc.grandTotal-calc.price,col)}</div>
            </div>
            <div>
              <div style={{fontSize:10,color:C.textDim}}>{t.increaseLabel}</div>
              <div style={{fontSize:16,fontWeight:700,color:C.purple,fontFamily:"'DM Mono',monospace"}}>
                +{calc.price>0?Math.round(((calc.grandTotal-calc.price)/calc.price)*100):0}%
              </div>
            </div>
            <div>
              <div style={{fontSize:10,color:C.textDim}}>{t.crTaxLabel}</div>
              <div style={{fontSize:16,fontWeight:700,color:C.amber,fontFamily:"'DM Mono',monospace"}}>{fmt(calc.crTax,col)}</div>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(320px, 1fr))",gap:20,marginBottom:20}}>
          {/* Breakdown */}
          <div style={card}>
            <h3 style={{fontSize:13,letterSpacing:2,color:C.accent,textTransform:"uppercase",margin:"0 0 14px",fontWeight:600}}>{t.breakdownTitle}</h3>
            <Row label={t.vehiclePrice} amount={calc.price} color={PIE[0]} col={col}/>
            <Row label={t.flTax} amount={calc.flTax} color={PIE[1]} col={col}/>
            <div style={{fontSize:10,color:C.textDim,textTransform:"uppercase",letterSpacing:2,padding:"10px 0 4px"}}>{t.shippingLogistics}</div>
            <Row label={t.shipJax} amount={150} color={PIE[2]} indent col={col}/>
            <Row label={t.oceanFreight} amount={1200} color={PIE[3]} indent col={col}/>
            <Row label={t.insurance} amount={500} color={PIE[4]} indent col={col}/>
            <div style={{fontSize:10,color:C.textDim,textTransform:"uppercase",letterSpacing:2,padding:"10px 0 4px"}}>{t.inCountry}</div>
            <Row label={t.customs} amount={400} color={PIE[5]} indent col={col}/>
            <Row label={t.storage} amount={200} color={PIE[6]} indent col={col}/>
            <Row label={t.marchamo} amount={500} color={PIE[7]} indent col={col}/>
            <Row label={t.repairs} amount={500} color={PIE[8]} indent col={col}/>
            <div style={{fontSize:10,color:C.textDim,textTransform:"uppercase",letterSpacing:2,padding:"10px 0 4px"}}>{t.importTax}</div>
            <Row label={`${t.crImportTax} (70% × ${fmt(calc.price,false)} + ${fmt(calc.totalShipping,false)})`} amount={calc.crTax} color={PIE[9]} col={col}/>
            <div style={{display:"flex",justifyContent:"space-between",paddingTop:14,marginTop:8,borderTop:`2px solid ${C.accentMid}`}}>
              <span style={{fontSize:15,fontWeight:700}}>{t.grandTotal}</span>
              <span style={{fontSize:15,fontWeight:700,fontFamily:"'DM Mono',monospace",color:C.accent}}>{fmt(calc.grandTotal,col)}</span>
            </div>
          </div>

          {/* Charts */}
          <div style={{display:"flex",flexDirection:"column",gap:20}}>
            <div style={{...card,display:"flex",flexDirection:"column",alignItems:"center"}}>
              <h3 style={{fontSize:13,letterSpacing:2,color:C.accent,textTransform:"uppercase",margin:"0 0 14px",fontWeight:600,alignSelf:"flex-start"}}>{t.distributionTitle}</h3>
              <Donut segments={donutSegs} total={calc.grandTotal} centerLabel={t.totalLabel} col={col}/>
              <div style={{display:"flex",flexWrap:"wrap",gap:6,marginTop:14,justifyContent:"center"}}>
                {donutSegs.map((s,i)=>(
                  <div key={i} style={{display:"flex",alignItems:"center",gap:4,fontSize:10,color:C.textDim}}>
                    <div style={{width:8,height:8,borderRadius:2,background:s.color}}/>{s.label}
                  </div>
                ))}
              </div>
            </div>
            <div style={card}>
              <h3 style={{fontSize:13,letterSpacing:2,color:C.accent,textTransform:"uppercase",margin:"0 0 14px",fontWeight:600}}>{t.byCategoryTitle}</h3>
              <Bars items={catBars} col={col}/>
            </div>
          </div>
        </div>

        {/* Tax + Comparison */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(320px, 1fr))",gap:20,marginBottom:24}}>
          <div style={card}>
            <h3 style={{fontSize:13,letterSpacing:2,color:C.accent,textTransform:"uppercase",margin:"0 0 14px",fontWeight:600}}>{t.taxTitle}</h3>
            <div style={{padding:16,borderRadius:12,background:C.bg,marginBottom:16}}>
              <div style={{fontSize:11,color:C.textDim,marginBottom:10}}>{t.crTaxCalc}</div>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:13}}>
                  <span style={{color:C.textDim}}>70% × {t.vehiclePrice}</span>
                  <span style={{fontFamily:"'DM Mono',monospace",color:PIE[0]}}>{fmt(calc.price*0.7,col)}</span>
                </div>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:13}}>
                  <span style={{color:C.textDim}}>+ {t.totalShipping}</span>
                  <span style={{fontFamily:"'DM Mono',monospace",color:PIE[2]}}>{fmt(calc.totalShipping,col)}</span>
                </div>
                <div style={{borderTop:`1px solid ${C.border}`,paddingTop:8,display:"flex",justifyContent:"space-between",fontSize:14,fontWeight:700}}>
                  <span>{t.crImportTax}</span>
                  <span style={{fontFamily:"'DM Mono',monospace",color:PIE[9]}}>{fmt(calc.crTax,col)}</span>
                </div>
              </div>
            </div>
            <div style={{fontSize:11,color:C.textDim,marginBottom:10}}>{t.costStack}</div>
            <div style={{display:"flex",height:32,borderRadius:8,overflow:"hidden",marginBottom:12}}>
              {stackItems.map((s,i)=>(
                <div key={i} style={{width:`${(s.value/calc.grandTotal)*100}%`,background:s.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,color:"#fff",transition:"width 0.6s ease",minWidth:s.value>0?2:0}}>
                  {(s.value/calc.grandTotal)>0.08?`${Math.round((s.value/calc.grandTotal)*100)}%`:""}
                </div>
              ))}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
              {stackItems.map((s,i)=>(
                <div key={i} style={{display:"flex",alignItems:"center",gap:5,fontSize:11}}>
                  <div style={{width:10,height:10,borderRadius:3,background:s.color,flexShrink:0}}/>
                  <span style={{color:C.textDim}}>{s.label}:</span>
                  <span style={{fontFamily:"'DM Mono',monospace",fontWeight:600}}>{fmt(s.value,col)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Comparison */}
          <div style={{...card,display:"flex",flexDirection:"column",justifyContent:"center"}}>
            <div style={{textAlign:"center",padding:"20px 0"}}>
              <div style={{fontSize:13,color:C.textDim,marginBottom:20}}>
                {fmt(calc.price,false)} {t.becomes}
              </div>
              <div style={{display:"flex",justifyContent:"center",alignItems:"center",gap:16,flexWrap:"wrap"}}>
                <div style={{padding:"18px 24px",borderRadius:14,background:C.bg}}>
                  <div style={{fontSize:10,color:C.textDim,marginBottom:4,textTransform:"uppercase",letterSpacing:1}}>{t.buyFL}</div>
                  <div style={{fontSize:26,fontWeight:800,fontFamily:"'DM Mono',monospace",color:C.text}}>{fmt(calc.price,col)}</div>
                </div>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={C.accent} strokeWidth="2.5" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
                <div style={{padding:"18px 24px",borderRadius:14,background:"linear-gradient(135deg, #E8F9F1, #EFF6FF)",border:`1px solid ${C.accentMid}`}}>
                  <div style={{fontSize:10,color:C.accent,marginBottom:4,textTransform:"uppercase",letterSpacing:1,fontWeight:600}}>{t.landedCR}</div>
                  <div style={{fontSize:26,fontWeight:800,fontFamily:"'DM Mono',monospace",color:C.accent}}>{fmt(calc.grandTotal,col)}</div>
                </div>
              </div>
              <div style={{marginTop:20,fontSize:13,color:C.textMid}}>
                {t.increaseLabel}: <strong style={{color:C.coral}}>+{calc.price>0?Math.round(((calc.grandTotal-calc.price)/calc.price)*100):0}%</strong>
              </div>
            </div>
            <div style={{marginTop:8,padding:16,borderRadius:12,background:C.accentLight,border:`1px solid ${C.accentMid}`,textAlign:"center"}}>
              <div style={{fontSize:11,color:C.accent,fontWeight:600,marginBottom:4}}>{t.totalColones}</div>
              <div style={{fontSize:24,fontWeight:800,fontFamily:"'DM Mono',monospace",color:C.text}}>
                ₡{new Intl.NumberFormat("es-CR").format(Math.round(calc.grandTotal*EXCHANGE_RATE))}
              </div>
              <div style={{fontSize:11,color:C.textDim,marginTop:4}}>{t.rate}: $1 = ₡{EXCHANGE_RATE}</div>
            </div>
          </div>
        </div>

        <div style={{textAlign:"center",padding:"16px 0",fontSize:11,color:C.textDim}}>
          {t.footer} &bull; {t.rate}: ₡{EXCHANGE_RATE}/USD &bull; FL tax 6% &bull; CR tax = 70% {lang?"valor vehículo":"vehicle value"} + {lang?"envío":"shipping"}
        </div>
      </div>
    </div>
  );
}
