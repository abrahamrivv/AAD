"use client";

import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type FormData = Record<string, string | boolean>;
type Photo = { name: string; data: string; type: string; preview: string };
const STORAGE_KEY = "digitalizados-adopcion-v1";
const initial: FormData = { nombre:"", whatsapp:"", correo:"", direccion:"", vivienda:"", otraVivienda:"", tierra:"", largo:"", ancho:"", instalaciones:"", detalleInstalaciones:"", distancias:"", agua:"", motivacion:"", visita:"", imagen:"", privacidad:false, website:"" };

export function AdoptionForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>(initial);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);
  const started = useRef(Date.now());

  useEffect(() => {
    try { const saved = localStorage.getItem(STORAGE_KEY); if (saved) setData({ ...initial, ...JSON.parse(saved) }); } catch {}
  }, []);
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }, [data]);

  const set = (name: string, value: string | boolean) => setData(v => ({...v, [name]: value}));
  const input = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    let value: string | boolean = e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value;
    if (e.target.name === "whatsapp") value = String(value).replace(/\D/g,"").slice(0,10);
    set(e.target.name, value);
  };
  const radio = (name: string, value: string, label: string) => <label className="radio"><input type="radio" name={name} value={value} checked={data[name]===value} onChange={input} /><span>{label}</span></label>;

  const requiredByStep = [
    ["nombre","whatsapp","correo"],
    ["direccion","vivienda","tierra","largo","ancho","instalaciones","distancias"],
    [], ["agua","motivacion"], ["visita","imagen","privacidad"]
  ];
  const validate = () => {
    if (step === 2 && photos.length < 1) return "Adjunta al menos 1 fotografía para continuar.";
    if (requiredByStep[step].some(k => !data[k])) return "Completa los campos requeridos de este paso.";
    if (step === 0 && !/^\d{10}$/.test(String(data.whatsapp))) return "El WhatsApp debe tener 10 dígitos.";
    if (step === 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.correo))) return "Ingresa un correo electrónico válido.";
    if (step === 1 && data.vivienda === "otra" && !data.otraVivienda) return "Describe brevemente tu situación de vivienda.";
    if (step === 1 && data.instalaciones === "si" && !data.detalleInstalaciones) return "Describe las instalaciones cercanas.";
    return "";
  };
  const next = () => { const e = validate(); if (e) return setError(e); setError(""); setStep(s => Math.min(4,s+1)); };

  const compress = (file: File) => new Promise<Photo>((resolve,reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 1600 / Math.max(img.width,img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width*scale); canvas.height = Math.round(img.height*scale);
        canvas.getContext("2d")?.drawImage(img,0,0,canvas.width,canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg",.8);
        resolve({name:file.name.replace(/\.[^.]+$/,"")+".jpg",type:"image/jpeg",data:dataUrl.split(",")[1],preview:dataUrl});
      };
      img.onerror = reject; img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
  const selectPhotos = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (photos.length + files.length > 6) return setError("Puedes adjuntar hasta 6 fotografías. Quita una para agregar otra.");
    setStatus("Comprimiendo fotografías…"); setProgress(5);
    try {
      const added: Photo[] = [];
      for (let i=0;i<files.length;i++) { added.push(await compress(files[i])); setProgress(Math.round(((i+1)/files.length)*100)); }
      setPhotos(p => [...p,...added]); setError(""); setStatus("");
    } catch { setError("No pudimos procesar una fotografía. Usa una imagen JPG, PNG, WEBP o HEIC distinta."); setStatus(""); }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault(); const issue = validate(); if (issue) return setError(issue);
    if (data.website) return;
    if (Date.now() - started.current < 15000) return setError("La solicitud se completó demasiado rápido. Revisa tus respuestas y vuelve a enviar.");
    const endpoint = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL;
    if (!endpoint) return setError("El canal de envío aún no está configurado. Conservamos tus respuestas en este dispositivo.");
    setStatus("Subiendo solicitud…"); setProgress(15); setError("");
    try {
      const timer = window.setInterval(() => setProgress(p => Math.min(88,p+4)), 500);
      const payload = {...data, area:Number(data.largo)*Number(data.ancho), fotos:photos.map(({name,type,data})=>({name,type,data}))};
      const res = await fetch(endpoint,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(payload)});
      window.clearInterval(timer); setProgress(95); setStatus("Confirmando folio…");
      const json = await res.json(); if (!json.ok) throw new Error(json.error || "respuesta inválida");
      localStorage.removeItem(STORAGE_KEY); sessionStorage.setItem("adopcion-folio",json.folio); setProgress(100); router.push(`/gracias?folio=${encodeURIComponent(json.folio)}`);
    } catch { setStatus(""); setError("La solicitud no llegó al equipo. Revisa tu conexión y vuelve a intentarlo; todo lo capturado sigue aquí."); }
  };

  return <form className="wizard" onSubmit={submit} noValidate>
    <div className="progress-head"><span>PASO {step+1} DE 5</span><span>{["Contacto","El espacio","Evidencia","Compromiso","Autorizaciones"][step]}</span></div>
    <div className="progress-track"><i style={{width:`${(step+1)*20}%`}} /></div>
    {step===0 && <fieldset><legend>Contacto</legend>
      <label>¿Cuál es tu nombre completo?<input name="nombre" value={String(data.nombre)} onChange={input} autoComplete="name" required /></label>
      <div className="question"><p>¿Cuál es tu número de WhatsApp y correo electrónico?</p><div className="two">
        <label>WhatsApp<input name="whatsapp" inputMode="numeric" placeholder="81 1234 5678" value={String(data.whatsapp)} onChange={input} required /></label>
        <label>Correo electrónico<input name="correo" type="email" value={String(data.correo)} onChange={input} autoComplete="email" required /></label>
      </div></div>
    </fieldset>}
    {step===1 && <fieldset><legend>El espacio</legend>
      <label>¿En qué dirección y colonia se plantaría el árbol?<textarea name="direccion" value={String(data.direccion)} onChange={input} placeholder="Calle, número, colonia, municipio y código postal" /></label>
      <div className="question"><p>¿La vivienda es propia o cuentas con autorización?</p>{radio("vivienda","propia","Es propia")}{radio("vivienda","rentada_autorizada","Es rentada y tengo autorización")}{radio("vivienda","rentada_sin_autorizacion","Es rentada y aún no tengo autorización")}{radio("vivienda","otra","Otra situación")}
        {(data.vivienda==="rentada_sin_autorizacion"||data.vivienda==="otra") && <div className="notice">Necesitarás autorización del propietario antes de plantar.</div>}
        {data.vivienda==="otra" && <label>Describe tu caso<input name="otraVivienda" value={String(data.otraVivienda)} onChange={input}/></label>}
      </div>
      <div className="question"><p>¿Ya cuentas con espacio de tierra sin romper piso o concreto?</p>{radio("tierra","si","Sí")}{radio("tierra","no","No")}{data.tierra==="no"&&<div className="notice">El espacio de tierra es requisito y la solicitud probablemente no proceda. Puedes continuar para que el equipo la revise.</div>}</div>
      <div className="question"><p>¿Cuáles son las dimensiones aproximadas?</p><small>Indica el largo y ancho aproximados en metros.</small><div className="two"><label>Largo (m)<input type="number" min=".1" step=".1" name="largo" value={String(data.largo)} onChange={input}/></label><label>Ancho (m)<input type="number" min=".1" step=".1" name="ancho" value={String(data.ancho)} onChange={input}/></label></div></div>
      <div className="question"><p>¿Sabes si hay tuberías, cableado, cisternas o registros cerca?</p>{radio("instalaciones","no","Sé que no existen instalaciones cercanas")}{radio("instalaciones","si","Sí existen instalaciones cercanas")}{radio("instalaciones","no_se","No estoy seguro")}{data.instalaciones==="si"&&<label>¿Cuáles y a qué distancia?<input name="detalleInstalaciones" value={String(data.detalleInstalaciones)} onChange={input}/></label>}</div>
      <label>¿El espacio está alejado de bardas, construcciones, cables y otras instalaciones?<textarea name="distancias" value={String(data.distancias)} onChange={input}/><small>Explica brevemente si existe algún elemento cercano.</small></label>
    </fieldset>}
    {step===2 && <fieldset><legend>Evidencia</legend><p>Adjunta al menos una fotografía clara del lugar.</p><p className="help">Procura que se vean el suelo, el espacio disponible y cualquier barda, cable u obstáculo cercano. Puedes seleccionar hasta 6 imágenes.</p>
      <label className="upload">Elegir fotos de mi galería<input type="file" accept="image/jpeg,image/png,image/webp,image/heic" multiple onChange={selectPhotos}/></label>
      <div className="previews">{photos.map((p,i)=><figure key={p.name+i}><img src={p.preview} alt={`Vista previa ${i+1}`} /><button type="button" onClick={()=>setPhotos(v=>v.filter((_,x)=>x!==i))}>Quitar</button></figure>)}</div><small>{photos.length}/6 fotografías</small>
    </fieldset>}
    {step===3 && <fieldset><legend>Compromiso</legend>
      <div className="question"><p>¿Cuentas con agua cercana y te comprometes a regar, proteger y cuidar el árbol?</p>{radio("agua","si","Sí")}{radio("agua","no","No")}</div>
      <label>¿Por qué te gustaría adoptar un árbol y qué significa para ti?<textarea name="motivacion" minLength={100} value={String(data.motivacion)} onChange={input}/><small>{String(data.motivacion).length} caracteres · sugerimos al menos 100</small></label>
    </fieldset>}
    {step===4 && <fieldset><legend>Autorizaciones</legend>
      <div className="question"><p>¿Aceptas que el equipo visite y valide el espacio?</p><blockquote>Entiendo que la solicitud puede rechazarse si se detecta algún riesgo para las personas, la propiedad, las instalaciones o el crecimiento saludable del árbol.</blockquote>{radio("visita","si","Sí, acepto")}{radio("visita","no","No acepto")}{data.visita==="no"&&<div className="notice">La validación es requisito para participar.</div>}</div>
      <div className="legal question"><p>Autorización obligatoria de imagen y difusión</p><blockquote>Para participar, autorizo a Digitalizados a tomar fotografías y videos del espacio, del proceso de plantación y del árbol, así como a publicarlos en sus redes sociales, sitio web y otros canales de comunicación con el propósito de documentar y difundir esta iniciativa ambiental. Entiendo que esta autorización es un requisito para realizar la plantación.</blockquote>{radio("imagen","si_nombre","Sí, autorizo y permito que se publique mi nombre")}{radio("imagen","si_anonimo","Sí, autorizo, pero solicito que no se publique mi nombre")}{radio("imagen","no","No autorizo y entiendo que no podré participar")}</div>
      {/* TODO(Digitalizados): revisión jurídica requerida antes de publicar conforme a LFPDPPP. */}
      <label className="privacy"><input type="checkbox" name="privacidad" checked={Boolean(data.privacidad)} onChange={input}/><span>Acepto el <a href="#privacidad">aviso de privacidad</a>. Mis datos se usarán únicamente para gestionar esta iniciativa: revisar el espacio, contactarme, coordinar la plantación y documentar el proceso.</span></label>
      <label className="honeypot" aria-hidden="true">Sitio web<input name="website" value={String(data.website)} onChange={input} tabIndex={-1} autoComplete="off"/></label>
    </fieldset>}
    {error&&<div className="form-error" role="alert">{error}</div>}
    {status&&<div className="send-status" role="status"><span>{status}</span><div><i style={{width:`${progress}%`}}/></div><b>{progress}%</b></div>}
    <div className="form-actions">{step>0&&<button type="button" className="secondary" onClick={()=>{setError("");setStep(s=>s-1)}} disabled={!!status}>Atrás</button>}{step<4?<button type="button" className="primary" onClick={next}>Continuar</button>:<button type="submit" className="primary" disabled={!!status}>{status?"Enviando…":"Enviar solicitud"}</button>}</div>
  </form>;
}
