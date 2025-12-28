import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import s from "./Sidebar.module.scss";

// Solo las opciones solicitadas
const MENU_ITEMS = [
  { label: "ANIMACION", path: "/" },
  { label: "DASHBOARD", path: "/Dashboard" },
  { label: "PROGRAMA TU WEB", path: "/Programa" },
];

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const toggleMenu = () => setIsOpen(!isOpen);

  const handleNavigation = (path: string) => {
    setIsOpen(false);
    // Pequeño delay para dejar que la animación de cierre inicie antes de cambiar de página
    setTimeout(() => navigate(path), 300);
  };

  // --- VARIANTS DE ANIMACIÓN (Lateral + Velocidad) ---
  const sidebarVariants = {
    closed: { 
      x: "100%", 
      skewX: 0,
      transition: { type: "spring", stiffness: 400, damping: 40 }
    },
    open: { 
      x: "0%", 
      skewX: -5, // Inclinación para efecto de velocidad mecánica
      transition: { 
        type: "spring", 
        stiffness: 200, 
        damping: 25,
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    closed: { x: 50, opacity: 0 },
    open: { x: 0, opacity: 1 }
  };

  return (
    <>
      {/* BOTÓN HAMBURGUESA (Fijo Arriba-Derecha) */}
      <button 
        className={`${s.hamburger} ${isOpen ? s.active : ''}`} 
        onClick={toggleMenu}
        aria-label="Toggle Menu"
      >
        <div className={s.lineTop} />
        <div className={s.lineMid} />
        <div className={s.lineBot} />
      </button>

      {/* OVERLAY Y MENÚ */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Fondo oscuro (Backdrop) */}
            <motion.div 
              className={s.backdrop}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={toggleMenu}
            />

            {/* Panel Lateral */}
            <motion.nav 
              className={s.sidebar}
              initial="closed"
              animate="open"
              exit="closed"
              variants={sidebarVariants}
            >
              <div className={s.decorationGrid} /> {/* Fondo de rejilla decorativa */}
              
              <div className={s.header}>
                <span className={s.headerTitle}>Dead Code</span>
                <div className={s.statusDot} />
              </div>

              <ul className={s.linkList}>
                {MENU_ITEMS.map((item, idx) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <motion.li 
                      key={idx} 
                      variants={itemVariants}
                      className={s.linkWrapper}
                    >
                      <button 
                        onClick={() => handleNavigation(item.path)}
                        className={`${s.linkBtn} ${isActive ? s.linkActive : ''}`}
                        data-text={item.label} // Atributo para efecto glitch CSS
                      >
                        <span className={s.brackets}>[</span>
                        <span className={s.text}>{item.label}</span>
                        <span className={s.brackets}>]</span>
                      </button>
                    </motion.li>
                  );
                })}
              </ul>

           
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  );
}