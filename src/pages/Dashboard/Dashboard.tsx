import { motion } from "framer-motion";
import Sidebar from "../../components/Sidebar/Sidebar"; 
import Valores from "../../components/Valores/Valores";
import s from "./Dashboard.module.scss";

export default function Dashboard() {
  // Simulación de hora real para darle toque técnico

  // Variantes de animación para el texto (Reveal elegante)
  const reveal = {
    hidden: { y: "100%", opacity: 0 },
    visible: { 
      y: "0%", 
      opacity: 1, 
      transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] } // Curva Bezier estilo Apple
    }
  };

  const container = {
    visible: {
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  return (
    <div className={s.dashboardWrap}>
      <Sidebar />

      <main className={s.mainContent}>
        
        {/* HEADER SECTION */}
        <motion.header 
          className={s.heroHeader}
          initial="hidden"
          animate="visible"
          variants={container}
        >
          {/* Metadata Bar */}
          <motion.div variants={reveal} className={s.metaRow}>
         
          </motion.div>

          {/* TITULO MASIVO */}
          <div className={s.titleContainer}>
            <motion.h1 className={s.bigTitle} variants={reveal}>
              DEAD CODE
            </motion.h1>
          </div>

          {/* Subtítulo y Descripción */}
          <div className={s.subtitleRow}>
            <motion.p className={s.description} variants={reveal}>
              Infraestructura digital crítica. <br />
              <strong>Construimos lo que otros no se atreven a escalar.</strong>
            </motion.p>

         
          </div>
        </motion.header>

        {/* VALORES INYECTADOS */}
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.8, ease: "easeOut" }}
        >
          <Valores />
        </motion.div>

      </main>
    </div>
  );
}