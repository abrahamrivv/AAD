import { AdoptionForm } from "./AdoptionForm";

const steps = [
  ["01", "Solicitas", "Comparte tus datos y fotografías del espacio."],
  ["02", "Validamos", "Revisamos el lugar y, si hace falta, lo visitamos."],
  ["03", "Agendamos", "Confirmamos contigo la fecha de plantación."],
  ["04", "Adoptas", "Riegas, proteges y cuidas el árbol."],
];

const requirements = [
  "Domicilio dentro del área metropolitana de Monterrey.",
  "Espacio de tierra real, sin romper piso o concreto.",
  "Vivienda propia o autorización del propietario.",
  "Área alejada de tuberías, cables, cisternas, bardas y construcciones.",
  "Acceso a agua y compromiso de riego constante.",
  "Aceptar la visita de validación y la autorización de imagen.",
];

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a href="#inicio" aria-label="Digitalizados, ir al inicio">
          <img src="/digitalizados-logo.png" alt="Digitalizados" className="logo" />
        </a>
        <a className="header-cta" href="#solicitud">Solicitar mi árbol</a>
      </header>

      <section className="hero grid-bg" id="inicio">
        <div className="eyebrow">INICIATIVA LOCAL · MONTERREY, N.L.</div>
        <div className="hero-grid">
          <div>
            <h1>La tecnología avanza.<br /><span>El planeta también nos necesita.</span></h1>
            <p className="hero-copy">Digitalizados planta un árbol en tu casa en Monterrey. Tú lo adoptas y lo cuidas.</p>
            <a className="primary-cta" href="#solicitud">Solicitar mi árbol <span aria-hidden="true">↘</span></a>
          </div>
          <div className="system-tree" aria-label="Diagrama de un árbol formado por nodos">
            <i className="trunk" /><i className="branch b1" /><i className="branch b2" />
            <i className="branch b3" /><i className="branch b4" />
            {[1,2,3,4,5,6,7].map(n => <b className={`node n${n}`} key={n} />)}
            <span>ACCIÓN CONCRETA<br />/ IMPACTO DURADERO</span>
          </div>
        </div>
        <div className="hero-data"><span>25.6866° N</span><span>100.3161° W</span><span>ÁRBOL_01</span></div>
      </section>

      <section className="section manifesto" id="por-que">
        <div className="section-label">01 / POR QUÉ</div>
        <div>
          <h2>La otra mitad de la conversación tecnológica.</h2>
          <p>Cubrimos IA, chips, data centers y automatización todos los días. Esa infraestructura consume energía y agua. En México —de Querétaro a Nuevo León— ya es una conversación real.</p>
          <p>No es una postura anti-tecnología. Es reconocer el sistema completo: la innovación y el planeta que la sostiene.</p>
          <p>Un árbol en una casa de Monterrey no resuelve el problema. Sí es una acción concreta, verificable y capaz de durar décadas.</p>
          <p>Aquí el calor extremo, la poca sombra urbana y las sequías recientes no son abstracciones. Por eso empezamos local.</p>
        </div>
      </section>

      <section className="section process">
        <div className="section-label">02 / CÓMO FUNCIONA</div>
        <div className="steps">
          {steps.map(([n,title,body]) => <article key={n}><span>{n}</span><h3>{title}</h3><p>{body}</p></article>)}
        </div>
      </section>

      <section className="section requirements">
        <div className="section-label">03 / REQUISITOS</div>
        <div>
          <h2>Antes de solicitar, confirma que tu espacio puede recibirlo.</h2>
          <ul>{requirements.map((item, i) => <li key={item}><span>0{i+1}</span>{item}</li>)}</ul>
        </div>
      </section>

      <section className="form-section grid-bg" id="solicitud">
        <div className="section-label">04 / SOLICITUD</div>
        <div className="form-intro">
          <h2>Adopta un árbol.</h2>
          <p>Completar la solicitud toma algunos minutos. Ten listas entre 3 y 6 fotos claras del espacio.</p>
        </div>
        <AdoptionForm />
      </section>

      <section className="section faq">
        <div className="section-label">05 / PREGUNTAS</div>
        <div>
          <h2>Lo esencial, sin letra pequeña.</h2>
          <details><summary>¿Tiene costo?</summary><p>No. Digitalizados regala e instala el árbol; tú asumes su cuidado constante.</p></details>
          {/* TODO(Digitalizados): confirmar cómo se comunica la selección de especie. */}
          <details><summary>¿Qué especie plantan?</summary><p>El equipo define la especie adecuada después de revisar el espacio, sus dimensiones y las condiciones del lugar.</p></details>
          <details><summary>¿Qué pasa si mi espacio no califica?</summary><p>Te informaremos el motivo. La prioridad es evitar riesgos para las personas, la propiedad y el crecimiento saludable del árbol.</p></details>
          {/* TODO(Digitalizados): definir la política si un árbol muere. */}
          <details><summary>¿Qué pasa si el árbol se muere?</summary><p>El equipo revisará el caso contigo. Antes de publicar, Digitalizados confirmará si existe una política de reposición.</p></details>
          {/* TODO(Digitalizados): confirmar el tiempo real del proceso. */}
          <details><summary>¿Cuánto tarda el proceso?</summary><p>Depende de la revisión del espacio y la agenda de plantación. Recibirás una actualización después de enviar tu solicitud.</p></details>
          {/* TODO(Digitalizados): confirmar si negocios y otros inmuebles pueden participar. */}
          <details><summary>¿Aplica para negocios o solo casas?</summary><p>La iniciativa está enfocada en viviendas. Si el espacio pertenece a un negocio, envía la solicitud y el equipo evaluará el caso.</p></details>
        </div>
      </section>

      <footer>
        <img src="/digitalizados-logo.png" alt="Digitalizados" className="logo" />
        <p>Tecnología y negocios de LATAM. Una acción local por el lugar que sostiene todo lo demás.</p>
        <nav aria-label="Enlaces de pie de página">
          {/* TODO(Digitalizados): sustituir por las URLs oficiales de redes y privacidad. */}
          <a href="https://digitalizados.co">Sitio</a><a href="#privacidad">Aviso de privacidad</a><span>@Digitalizados</span>
        </nav>
      </footer>
      {/* Analítica: insertar aquí el script elegido por Digitalizados antes de publicar. */}
    </main>
  );
}
