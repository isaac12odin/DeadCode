/* eslint-disable @typescript-eslint/no-unused-vars */
import Sidebar from "../../components/Sidebar/Sidebar";
import CodeWeb from "../../components/codeweb/codeweb";
import s from "./Programa.module.scss";

export default function Programa() {
  return (
    <div className={s.wrapper}>
      <Sidebar />

      <div className={s.gridLayer} />

      <main className={s.mainContent}>
        <header className={s.header}>
          <div className={s.headerRow}>
            <h1 className={s.bigTitle}>Generador de prototipos</h1>
            <span className={s.hint}>Arrastra bloques, edita props, guarda.</span>
          </div>
        </header>

        <section className={s.workbench}>
          <CodeWeb className={s.codeweb} />
        </section>
      </main>
    </div>
  );
}
