import React from 'react';

const PILLARS = [
  {
    num: '01',
    title: 'Carpintería Seca en Cámara',
    desc: 'Armazones en pino radiata y raulí chileno con humedad controlada al 8%, uniones espigadas y garantía estructural escrita de 5 años.',
  },
  {
    num: '02',
    title: 'Tapicería Europea Certificada',
    desc: 'Linos belgas, terciopelos alemanes y felpas técnicas sobre 60.000 ciclos Martindale con barrera repelente a líquidos y rasguños.',
  },
  {
    num: '03',
    title: 'Ergonomía Alta Resiliencia',
    desc: 'Espumas HR de 35 kg/m³ combinadas con cincha elástica italiana Pirelli y fibra siliconada para mantener la forma sin hundimientos.',
  },
  {
    num: '04',
    title: 'Despacho e Instalación Propia',
    desc: 'Equipo propio en Región Metropolitana (desarme, subida e instalación en el living) y embalaje reforzado en jabas hacia todo Chile.',
  },
];

export const CraftsmanshipSection: React.FC = () => {
  return (
    <section id="taller" className="section-pad">
      <div className="container">
        <div className="section-header section-header--center">
          <span className="eyebrow">Ingeniería en Tapicería</span>
          <h2 className="section-title">Construcción seria, sin atajos internos</h2>
          <p className="section-subtitle">
            La diferencia entre un sillón decorativo y una pieza Royal Design está en lo que no se
            ve: densidad de espuma, secado de madera y precisión en cada costura.
          </p>
        </div>

        <div className="pillars-grid">
          {PILLARS.map((pillar) => (
            <div key={pillar.num} className="pillar-card">
              <span className="pillar-card__num">{pillar.num}</span>
              <h3>{pillar.title}</h3>
              <p>{pillar.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
