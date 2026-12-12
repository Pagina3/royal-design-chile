export type ProductCategory =
  | 'Sofás 3 Cuerpos'
  | 'Seccionales'
  | 'Poltronas'
  | 'Chaise Longue';

export interface ProductColorVariant {
  id: string;
  name: string;
  fabric: string;
  hex: string;
}

export interface ProductSizeOption {
  id: string;
  label: string;
  dimensions: string;
  priceDelta: number;
}

export interface SofaProduct {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  tag: string;
  basePrice: number;
  shortDesc: string;
  fullDesc: string;
  image: string;
  leadTime: string;
  colors: ProductColorVariant[];
  sizes: ProductSizeOption[];
  specs: {
    estructura: string;
    relleno: string;
    tapiz: string;
    patas: string;
    garantia: string;
  };
}

export const PRODUCTS: SofaProduct[] = [
  {
    id: 'sofa-vitacura-esmeralda',
    sku: 'RDC-VIT-301',
    name: 'Sofá Vitacura Velvet',
    category: 'Sofás 3 Cuerpos',
    tag: 'Colección Insignia',
    basePrice: 1290000,
    shortDesc:
      'Líneas arquitectónicas contemporáneas en terciopelo alemán antimanchas y base de nogal americano.',
    fullDesc:
      'Diseñado para salas de estar principales, el Sofá Vitacura combina un respaldo de ergonomía calibrada con espuma de alta resiliencia HR-35 y fibra siliconada. Estructura sólida de madera nativa seca en cámara.',
    image: './images/sofa-vitacura-emerald.jpg',
    leadTime: '12 a 15 días hábiles',
    colors: [
      { id: 'esmeralda', name: 'Verde Esmeralda', fabric: 'Terciopelo Alemán', hex: '#1F4B3B' },
      { id: 'petroleo', name: 'Azul Petróleo', fabric: 'Terciopelo Alemán', hex: '#223B49' },
      { id: 'arena', name: 'Arena Cálida', fabric: 'Lino Belga', hex: '#CFC5B4' },
      { id: 'grafito', name: 'Gris Grafito', fabric: 'Lino Belga', hex: '#46474A' },
    ],
    sizes: [
      { id: '2c', label: '2 Cuerpos (180 cm)', dimensions: '180 × 94 × 78 cm', priceDelta: -160000 },
      { id: '3c', label: '3 Cuerpos (220 cm)', dimensions: '220 × 94 × 78 cm', priceDelta: 0 },
      { id: '4c', label: '4 Cuerpos (260 cm)', dimensions: '260 × 96 × 78 cm', priceDelta: 240000 },
    ],
    specs: {
      estructura: 'Pino radiata y raulí seco en cámara (8% humedad), ensamblaje espigado',
      relleno: 'Espuma HR 35 kg/m³ + capa superior pluma sintética siliconada',
      tapiz: 'Terciopelo europeo 420 gr/m² con tratamiento hidrofóbico antimanchas',
      patas: 'Nogal americano torneado con regatones de bronce',
      garantia: '5 años en estructura · 2 años en tapicería y costuras',
    },
  },
  {
    id: 'seccional-cordillera-arena',
    sku: 'RDC-COR-402',
    name: 'Seccional Cordillera Lino',
    category: 'Seccionales',
    tag: 'Más Solicitado',
    basePrice: 1890000,
    shortDesc:
      'Generoso seccional en L tapizado en lino belga natural con costura francesa y cojines desmontables.',
    fullDesc:
      'Pensado para espacios amplios y vida familiar exigente. Su chaise de profundidad extendida y fundas con cierre oculto lavable permiten mantener la estética impecable año tras año.',
    image: './images/seccional-cordillera-arena.jpg',
    leadTime: '15 a 18 días hábiles',
    colors: [
      { id: 'arena', name: 'Arena Belga', fabric: 'Lino Belga', hex: '#D6CCBC' },
      { id: 'avellana', name: 'Taupe Avellana', fabric: 'Lino Belga', hex: '#9E8F7D' },
      { id: 'marfil', name: 'Marfil Natural', fabric: 'Lino Antimanchas', hex: '#ECE7DD' },
      { id: 'carbon', name: 'Carbón Suave', fabric: 'Lino Antimanchas', hex: '#3D3E40' },
    ],
    sizes: [
      { id: '260', label: '260 × 165 cm (Chaise Izq/Der)', dimensions: '260 × 165 × 76 cm', priceDelta: 0 },
      { id: '300', label: '300 × 180 cm (Gran Formato)', dimensions: '300 × 180 × 76 cm', priceDelta: 290000 },
      { id: '340', label: '340 × 190 cm (Estudio / Penthouse)', dimensions: '340 × 190 × 76 cm', priceDelta: 520000 },
    ],
    specs: {
      estructura: 'Madera nativa reforzada con cinchas elásticas italianas Pirelli',
      relleno: 'Doble densidad HR 32/35 kg/m³ con memoria de recuperación',
      tapiz: 'Lino belga 60% lino / 40% algodón tratado Easy-Clean',
      patas: 'Zócalo oculto en roble natural cepillado',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'poltrona-providencia-cuero',
    sku: 'RDC-PRV-105',
    name: 'Poltrona Providencia Cuero',
    category: 'Poltronas',
    tag: 'Cuero 100% Natural',
    basePrice: 890000,
    shortDesc:
      'Butaca escultórica en cuero plena flor color coñac montada sobre armazón de roble macizo.',
    fullDesc:
      'Una pieza de carácter atemporal para escritorios, bibliotecas y livings de autor. El cuero plena flor desarrolla una pátina noble con el uso y la carpintería expuesta luce uniones artesanales.',
    image: './images/poltrona-providencia-cuero.jpg',
    leadTime: '10 a 12 días hábiles',
    colors: [
      { id: 'conac', name: 'Cuero Coñac', fabric: 'Cuero Plena Flor', hex: '#9A5631' },
      { id: 'tabaco', name: 'Cuero Tabaco Oscuro', fabric: 'Cuero Plena Flor', hex: '#4F3124' },
      { id: 'negro', name: 'Cuero Ónix', fabric: 'Cuero Plena Flor', hex: '#222120' },
    ],
    sizes: [
      { id: 'std', label: 'Estándar (78 cm)', dimensions: '78 × 84 × 76 cm', priceDelta: 0 },
      { id: 'xl', label: 'Lounge Ancha (90 cm)', dimensions: '90 × 88 × 76 cm', priceDelta: 140000 },
    ],
    specs: {
      estructura: 'Roble chileno macizo lustrado a mano con aceite natural',
      relleno: 'Espuma anatómica D30 Soft + soporte lumbar integrado',
      tapiz: 'Cuero vacuno plena flor teñido en tambor (1.4 mm espesor)',
      patas: 'Estructura integral de roble macizo',
      garantia: '5 años en estructura y cuero natural',
    },
  },
  {
    id: 'poltrona-las-condes-boucle',
    sku: 'RDC-LCD-108',
    name: 'Poltrona Las Condes Bouclé',
    category: 'Poltronas',
    tag: 'Entrega Prioritaria',
    basePrice: 690000,
    shortDesc:
      'Silueta envolvente curva en bouclé europeo marfil con base zócalo en bronce cepillado.',
    fullDesc:
      'Su respaldo curvo continuo abraza la postura sin recargar el espacio visual. Ideal para conformar rincones de lectura o complementar sofás lineales en departamentos contemporáneos.',
    image: './images/poltrona-las-condes-boucle.jpg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'marfil', name: 'Marfil Bouclé', fabric: 'Bouclé Europeo', hex: '#ECE6DA' },
      { id: 'trigo', name: 'Trigo Tostado', fabric: 'Bouclé Europeo', hex: '#C6B49B' },
      { id: 'salvia', name: 'Gris Salvia', fabric: 'Bouclé Europeo', hex: '#9BA298' },
    ],
    sizes: [
      { id: 'std', label: 'Butaca Estándar (82 cm)', dimensions: '82 × 82 × 74 cm', priceDelta: 0 },
      { id: 'giratoria', label: 'Con Base Giratoria 360°', dimensions: '82 × 82 × 74 cm', priceDelta: 85000 },
    ],
    specs: {
      estructura: 'Terciado estructural curvado de alta resistencia',
      relleno: 'Espuma moldeada de poliuretano de alta densidad',
      tapiz: 'Bouclé italiano 580 gr/m² suave al tacto',
      patas: 'Zócalo metálico en acabado bronce antiguo cepillado',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-lo-barnechea-grafito',
    sku: 'RDC-LBA-312',
    name: 'Sofá Lo Barnechea Grafito',
    category: 'Sofás 3 Cuerpos',
    tag: 'Pet-Friendly',
    basePrice: 1190000,
    shortDesc:
      'Sofá modular de líneas rectas en tejido lana-grafito de trama cerrada anti-rasguños.',
    fullDesc:
      'Diseñado para uso intensivo sin sacrificar sobriedad arquitectónica. Sus apoyabrazos planos optimizan el área útil de asiento y su tejido de alta abrasión supera los 80.000 ciclos Martindale.',
    image: './images/sofa-lo-barnechea-grafito.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'grafito', name: 'Gris Grafito', fabric: 'Tejido Lana Técnico', hex: '#3B3D40' },
      { id: 'piedra', name: 'Gris Piedra', fabric: 'Tejido Lana Técnico', hex: '#888A8C' },
      { id: 'camel', name: 'Camel Urbano', fabric: 'Felpa Pet-Friendly', hex: '#A98563' },
    ],
    sizes: [
      { id: '2c', label: '2 Cuerpos (185 cm)', dimensions: '185 × 92 × 75 cm', priceDelta: -150000 },
      { id: '3c', label: '3 Cuerpos (225 cm)', dimensions: '225 × 92 × 75 cm', priceDelta: 0 },
      { id: '4c', label: '4 Cuerpos (265 cm)', dimensions: '265 × 92 × 75 cm', priceDelta: 220000 },
    ],
    specs: {
      estructura: 'Pino seco en cámara reforzado con escuadras metálicas',
      relleno: 'Bloque HR 35 kg/m³ indeformable + resortes zigzag de acero',
      tapiz: 'Mezcla lana técnica 80.000 ciclos Martindale Pet-Friendly',
      patas: 'Acero carbono negro mate (15 cm altura apta robot aspirador)',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'chaise-costanera-terracota',
    sku: 'RDC-COS-201',
    name: 'Chaise Longue Costanera',
    category: 'Chaise Longue',
    tag: 'Edición Atelier',
    basePrice: 980000,
    shortDesc:
      'Diván de descanso y lectura en terciopelo terracota con cojín cilíndrico y base en nogal.',
    fullDesc:
      'Pieza focal diseñada para dormitorios principales, vestidores o galerías luminosas. Incluye cojín lumbar cilíndrico con sujeción oculta y ángulo ergonómico de reposo.',
    image: './images/chaise-costanera-terracota.jpg',
    leadTime: '12 a 15 días hábiles',
    colors: [
      { id: 'terracota', name: 'Terracota Mate', fabric: 'Terciopelo Alemán', hex: '#A8553F' },
      { id: 'esmeralda', name: 'Verde Bosque', fabric: 'Terciopelo Alemán', hex: '#234A3C' },
      { id: 'marfil', name: 'Crema Lino', fabric: 'Lino Belga', hex: '#E3DACB' },
    ],
    sizes: [
      { id: '170', label: '170 × 78 cm (Estándar)', dimensions: '170 × 78 × 72 cm', priceDelta: 0 },
      { id: '190', label: '190 × 86 cm (XL)', dimensions: '190 × 86 × 72 cm', priceDelta: 120000 },
    ],
    specs: {
      estructura: 'Madera nativa seca en cámara + cincha elástica de alta tensión',
      relleno: 'Espuma anatómica multicapa HR 32 + guata termofusionada',
      tapiz: 'Terciopelo alemán mate antimanchas',
      patas: 'Largueros y patas en nogal macizo sellado',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'seccional-andes-modular',
    sku: 'RDC-AND-410',
    name: 'Seccional Andes Modular U',
    category: 'Seccionales',
    tag: 'Formato Familiar',
    basePrice: 2390000,
    shortDesc:
      'Gran seccional configurable en U para 6 a 7 personas con módulos independientes y lino premium.',
    fullDesc:
      'Nuestro formato más amplio para salas de estar familiares y casas en el sector oriente o regiones. Cada módulo se conecta mediante anclajes metálicos ocultos para reconfigurar cuando lo necesite.',
    image: './images/hero-sofa.jpg',
    leadTime: '18 a 22 días hábiles',
    colors: [
      { id: 'arena', name: 'Arena Natural', fabric: 'Lino Belga', hex: '#D8CFC0' },
      { id: 'gris', name: 'Gris Niebla', fabric: 'Lino Belga', hex: '#9D9B97' },
      { id: 'espresso', name: 'Café Espresso', fabric: 'Felpa Pet-Friendly', hex: '#4F4238' },
    ],
    sizes: [
      { id: 'u320', label: '320 × 175 × 175 cm', dimensions: '320 × 175 × 76 cm', priceDelta: 0 },
      { id: 'u360', label: '360 × 190 × 190 cm', dimensions: '360 × 190 × 76 cm', priceDelta: 380000 },
    ],
    specs: {
      estructura: 'Módulos independientes en pino seco con conectores de acero',
      relleno: 'Cojines asiento HR 35 kg/m³ + respaldo fibra hueca siliconada',
      tapiz: 'Lino belga prelavado antimanchas',
      patas: 'Patas ocultas antideslizantes de nivelación regulable',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
];
