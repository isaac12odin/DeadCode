import { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import s from "./Valores.module.scss";

// --- HOOK DE EFECTO DE TEXTO (CORREGIDO) ---
// Ahora acepta el parámetro 'active'. El hook siempre se ejecuta, 
// pero la lógica interna decide si cambiar el texto o no.
const useScramble = (text: string, active: boolean, speed: number = 40) => {
  const [displayText, setDisplayText] = useState("_");
  
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_#@&";

  useEffect(() => {
    // Si no está activo, no iniciamos el intervalo
    if (!active) return;

    let i = 0;
    const interval = setInterval(() => {
      setDisplayText((prev) => {
        if (i >= text.length) {
          clearInterval(interval);
          return text;
        }
        const scrambled = text
          .split("")
          .map((char, index) => {
            if (index < i) return text[index];
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join("");
        i += 1 / 3; 
        return scrambled;
      });
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed, active]); 

  return displayText;
};

// --- COMPONENTE DE TÍTULO (CORREGIDO) ---
const TechTitle = ({ text }: { text: string }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  
  // CORRECCIÓN: Llamamos al hook en el nivel superior SIEMPRE.
  // Le pasamos 'isInView' para que el hook sepa cuándo empezar.
  const scrambledText = useScramble(text, isInView);

  return <h3 ref={ref} className={s.techTitle}>{scrambledText}</h3>;
};

// --- DATOS (Español) ---
const MISSION = {
  id: "MSN-001",
  label: "DIRECTIVA_CENTRAL",
  title: "MISIÓN",
  text: "Construir software que sobreviva a la realidad. Desarrollamos plataformas digitales robustas y escalables enfocadas en resolver problemas operativos.",
  highlight: "Valor medible desde el primer día.",
  rationale: "El software estético que falla en producción es un pasivo, no un activo."
};

const VISION = {
  id: "VSN-002",
  label: "ESTADO_FUTURO",
  title: "VISIÓN",
  text: "Establecernos como la firma de referencia en sistemas de misión crítica. Convertimos el caos operativo de empresas en crecimiento en infraestructura digital eficiente.",
  highlight: "Socio técnico para operaciones de alto riesgo.",
  rationale: "La meta no es entregar código, es entregar continuidad operativa."
};

const VALUES = [
  { t: "INGENIERÍA CON INTENCIÓN", d: "Decisiones fundamentadas en métricas: rendimiento, seguridad y costo total.", r: "Improvisar genera deuda técnica." },
  { t: "PRODUCTO > EGO", d: "Priorizamos la utilidad del negocio sobre la vanidad tecnológica.", r: "El código es una herramienta, no arte." },
  { t: "CALIDAD PRÁCTICA", d: "Pruebas rigurosas y documentación viva. Automatización de procesos repetibles.", r: "Sin evidencia, 'funciona' es solo una opinión." },
  { t: "RESPONSABILIDAD TOTAL", d: "Dueños del ciclo completo: desde el diseño hasta el soporte post-lanzamiento.", r: "Delegar la falla no es profesional." },
  { t: "TRANSPARENCIA RADICAL", d: "Comunicación sin filtros: riesgos reales, fechas reales, estatus real.", r: "Las sorpresas en producción son inaceptables." },
  { t: "SEGURIDAD POR DISEÑO", d: "Blindaje, gestión de identidades y protección de datos desde la arquitectura.", r: "La seguridad no es un parche, es un cimiento." },
  { t: "INNOVACIÓN CON RETORNO", d: "Adoptamos IA y nuevas tecnologías solo si mejoran el rendimiento operativo.", r: "Novedad sin impacto es desperdicio." },
  { t: "DISEÑO FUNCIONAL", d: "Interfaces de baja fricción y alta densidad de información.", r: "UX es eficiencia operativa." },
  { t: "MEJORA CONTINUA", d: "Ciclos de retroalimentación cortos, estandarización y refactorización estratégica.", r: "El software estático se degrada." }
];

// --- COMPONENTES UI ---

const StrategyCard = ({ data }: { data: typeof MISSION }) => {
  return (
    <div className={s.strategyCard}>
      <div className={s.cardMeta}>
        <span>{data.id}</span>
        <div className={s.line} />
        <span>{data.label}</span>
      </div>
      <div className={s.cardContent}>
        <h2>{data.title}</h2>
        <p>
          {data.text} <span className={s.highlight}>{data.highlight}</span>
        </p>
        <div className={s.rationaleBox}>
          <span className={s.icon}>//</span> <span className={s.label}>FUNDAMENTO:</span> {data.rationale}
        </div>
      </div>
    </div>
  );
};

export default function Valores() {
  return (
    <section className={s.container}>
      {/* Fondo de Grilla Arquitectónica */}
      <div className={s.gridLayer} />
      
      <section className={s.contentWrapper}>
        
        {/* Header Ejecutivo */}
        <header className={s.header}>
          <h1 className={s.mainTitle}>PROTOCOLOS DE OPERACIÓN</h1>
          <div className={s.headerDivider} />
        </header>

        {/* Sección Estratégica (Lado a Lado) */}
        <div className={s.strategySection}>
          <StrategyCard data={MISSION} />
          <StrategyCard data={VISION} />
        </div>

        {/* Grid de Valores */}
        <div className={s.valuesGrid}>
          {VALUES.map((val, i) => (
            <motion.div 
              key={i} 
              className={s.valueItem}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
            >
              <div className={s.valHeader}>
                <span className={s.index}>{(i + 1).toString().padStart(2, '0')}</span>
                {/* Título Técnico Corregido */}
                <TechTitle text={val.t} />
              </div>
              <div className={s.valBody}>
                <p>{val.d}</p>
                <div className={s.valFooter}>
                  <span className={s.label}>FUNDAMENTO:</span> {val.r}
                </div>
              </div>
              {/* Bordes Decorativos en esquinas */}
              <div className={s.cornerTopRight} />
              <div className={s.cornerBottomLeft} />
            </motion.div>
          ))}
        </div>

      </section>
    </section>
  );
}