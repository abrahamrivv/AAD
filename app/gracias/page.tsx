export default async function Gracias({searchParams}:{searchParams:Promise<{folio?:string}>}) {
  const {folio} = await searchParams;
  return <main className="thanks grid-bg">
    <img src="/digitalizados-logo.png" alt="Digitalizados" className="logo"/>
    <div className="thanks-tree"><i/><b/></div>
    <p className="eyebrow">SOLICITUD RECIBIDA</p>
    <h1>Tu solicitud ya está en revisión.</h1>
    <p className="folio">FOLIO · {folio || "POR CONFIRMAR"}</p>
    <p>El equipo revisará la información y las fotografías. Después te contactará por WhatsApp o correo para confirmar el siguiente paso.</p>
    {/* TODO(Digitalizados): confirmar el plazo real de respuesta antes de publicar. */}
    <p className="notice">Tiempo de respuesta: pendiente de confirmación por Digitalizados.</p>
    <div className="share"><span>Comparte la iniciativa</span><a href={`https://wa.me/?text=${encodeURIComponent("Adopta un árbol con Digitalizados: https://adopta.digitalizados.co")}`}>Compartir por WhatsApp</a></div>
    <a href="/" className="secondary-link">Volver al inicio</a>
  </main>;
}
