export type ProductCategory =
  | 'Sofás'
  | 'Comedores'
  | 'Respaldos'
  | 'Banquetas'
  | 'Mesas de Centro';

export interface ProductColorVariant {
  id: string;
  name: string;
  fabric: string;
  hex: string;
  image?: string;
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
    id: 'chester-premium',
    sku: 'MV-CHP-001',
    name: 'Chester Premium',
    category: 'Sofás',
    tag: 'Colección Insignia',
    basePrice: 449990,
    shortDesc:
      'Chesterfield clásico en cuero coñac con doble fila de capitoné en base y cojines decorativos incluidos.',
    fullDesc:
      'Nuestro emblemático Chester Premium de 200 × 85 cm combina capitoné artesanal profundo en respaldo, brazos en voluta y doble corrida de botones en la cenefa frontal. Incluye 2 asientos amplios de alta densidad y cojines de respaldo a tono y contraste.',
    image: './images/chester-premium.jpg',
    leadTime: '12 a 15 días hábiles',
    colors: [
      { id: 'conac', name: 'Cuero Coñac', fabric: 'Cuero Ecológico Premium', hex: '#6E3A24' },
      { id: 'tabaco', name: 'Tabaco Oscuro', fabric: 'Cuero Ecológico Premium', hex: '#43281C' },
      { id: 'negro', name: 'Ónix Clásico', fabric: 'Cuero Ecológico Premium', hex: '#222120' },
    ],
    sizes: [
      { id: 'std', label: 'Estándar 200 × 85 cm', dimensions: '200 × 85 × 78 cm', priceDelta: 0 },
      { id: 'xl', label: 'Extendido 230 × 88 cm', dimensions: '230 × 88 × 78 cm', priceDelta: 90000 },
    ],
    specs: {
      estructura: 'Madera nativa chilena seca en cámara, espigada y reforzada',
      relleno: 'Espuma HR 35 kg/m³ + napa siliconada de recuperación inmediata',
      tapiz: 'Cuero ecológico europeo de alta resistencia o felpa antimanchas a elección',
      patas: 'Patas torneadas clásicas en nogal espresso',
      garantia: '5 años en estructura · 2 años en tapicería y capitoné',
    },
  },
  {
    id: 'chester-colores',
    sku: 'MV-CHC-002',
    name: 'Chester Colores',
    category: 'Sofás',
    tag: 'Edición Patchwork',
    basePrice: 789990,
    shortDesc:
      'Diseño de autor en patchwork multicolor de rombos cosidos a mano con vivo turquesa y capitoné integral.',
    fullDesc:
      'Pieza única de declaración artística (200 × 85 cm). Cada rombo y panel frontal es ensamblado e hilvanado individualmente en nuestro taller, rematado con vivo de contraste turquesa en volutas y cenefa inferior abotonada.',
    image: './images/chester-colores.jpg',
    leadTime: '15 a 18 días hábiles',
    colors: [
      { id: 'patchwork', name: 'Patchwork Multicolor', fabric: 'Cuero & Gamuza Atelier', hex: '#C94A29' },
      { id: 'tierra', name: 'Tonos Tierra & Coñac', fabric: 'Cuero Plena Flor', hex: '#8A4E2D' },
      { id: 'nocturno', name: 'Negro & Carmesí', fabric: 'Cuero Plena Flor', hex: '#382224' },
    ],
    sizes: [
      { id: 'std', label: 'Estándar 200 × 85 cm', dimensions: '200 × 85 × 78 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Pino radiata y raulí seco en cámara con refuerzos perimetrales',
      relleno: 'Bloque HR 35 kg/m³ indeformable sobre cincha elástica italiana',
      tapiz: 'Patchwork artesanal en cueros y gamuzas con vivo turquesa de contraste',
      patas: 'Patas torneadas en madera ebanizada negro mate',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'chester-seccional',
    sku: 'MV-CHS-003',
    name: 'Chester Seccional',
    category: 'Sofás',
    tag: 'Gran Formato 250×200',
    basePrice: 649990,
    shortDesc:
      'Seccional en L estilo Chesterfield de 250 × 200 cm en terciopelo camel con capitoné envolvente.',
    fullDesc:
      'Amplitud familiar de 250 × 200 cm sin perder la elegancia del capitoné inglés. Su respaldo continuo rodea toda la escuadra hasta rematar en volutas clásicas en ambos extremos y cenefa inferior con botones tapizados.',
    image: './images/chester-seccional.jpg',
    leadTime: '14 a 18 días hábiles',
    colors: [
      { id: 'camel', name: 'Camel Tostado', fabric: 'Terciopelo Antimanchas', hex: '#9E7551' },
      { id: 'marfil', name: 'Marfil Crema', fabric: 'Lino Belga Antimanchas', hex: '#DFD8CC' },
      { id: 'grafito', name: 'Gris Grafito', fabric: 'Terciopelo Antimanchas', hex: '#43464B' },
    ],
    sizes: [
      { id: 'der', label: '250 × 200 cm (Vista Derecha)', dimensions: '250 × 200 × 78 cm', priceDelta: 0 },
      { id: 'izq', label: '250 × 200 cm (Vista Izquierda)', dimensions: '250 × 200 × 78 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Estructura nativa en escuadra desmontable con anclajes de acero',
      relleno: 'Doble densidad HR 32/35 kg/m³ con fibra siliconada',
      tapiz: 'Terciopelo o lino Easy-Clean lavable y pet-friendly',
      patas: 'Patas torneadas en nogal oscuro',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'chester-tradicional',
    sku: 'MV-CHT-004',
    name: 'Chester Tradicional',
    category: 'Sofás',
    tag: 'Clásico Acogedor',
    basePrice: 389990,
    shortDesc:
      'Chesterfield de 200 × 85 cm tapizado en lino marfil arena con patas torneadas en madera clara y 4 cojines.',
    fullDesc:
      'Luminoso, cálido y atemporal. El Chester Tradicional de 200 × 85 cm luce capitoné manual profundo, dos amplios cojines de asiento con funda desmontable, patas torneadas en pino natural lustrado y 4 cojines decorativos a tono.',
    image: './images/chester-tradicional.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'marfil', name: 'Marfil Arena', fabric: 'Lino Natural Easy-Clean', hex: '#D9D2C5' },
      { id: 'beige', name: 'Avellana Suave', fabric: 'Lino Natural Easy-Clean', hex: '#B4A592' },
      { id: 'perla', name: 'Gris Perla', fabric: 'Lino Natural Easy-Clean', hex: '#BDBFC2' },
    ],
    sizes: [
      { id: 'std', label: 'Estándar 200 × 85 cm', dimensions: '200 × 85 × 78 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Pino seco en cámara ensamblado con cola D3 y escuadras de madera',
      relleno: 'Espuma HR 32 kg/m³ de alta recuperación',
      tapiz: 'Lino tramado europeo tratado antimanchas',
      patas: 'Patas torneadas en pino natural sellado',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'chesterfit-estilo',
    sku: 'MV-CHF-005',
    name: 'Sofá Chesterfit Estilo',
    category: 'Sofás',
    tag: 'Tachas Doradas',
    basePrice: 449990,
    shortDesc:
      'Sofá 200 × 85 cm en terciopelo de alto brillo con asiento capitoné completo y tachas bronce frontales.',
    fullDesc:
      'El Sofá Chesterfit Estilo destaca por su silueta camelback sutilmente ondulada, asiento corrido íntegramente capitoné para máxima elegancia inglesa y doble hilera de tachas metálicas doradas aplicadas a mano en ambas volutas.',
    image: './images/chesterfit-azul.jpg',
    leadTime: '12 a 15 días hábiles',
    colors: [
      {
        id: 'azul-rey',
        name: 'Azul Rey',
        fabric: 'Terciopelo Alemán',
        hex: '#163675',
        image: './images/chesterfit-azul.jpg',
      },
      {
        id: 'celeste',
        name: 'Celeste Cielo',
        fabric: 'Terciopelo Alemán',
        hex: '#6D97BF',
        image: './images/chesterfit-celeste.jpg',
      },
      {
        id: 'esmeralda',
        name: 'Verde Esmeralda',
        fabric: 'Terciopelo Alemán',
        hex: '#1B5E4A',
      },
    ],
    sizes: [
      { id: 'std', label: 'Estándar 200 × 85 cm', dimensions: '200 × 85 × 80 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Madera nativa reforzada con resortes zigzag y cincha elástica',
      relleno: 'Bloque continuo HR 35 kg/m³ con capitoné profundo de botones',
      tapiz: 'Terciopelo alemán suave al tacto resistente a mascotas',
      patas: 'Patas torneadas nogal + tachas bronce antiguo clavadas a mano',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-alonso',
    sku: 'MV-ALO-006',
    name: 'Sofá Alonso',
    category: 'Sofás',
    tag: 'Capitoné 360°',
    basePrice: 449990,
    shortDesc:
      'Sofá 3 cuerpos de 200 × 85 cm en felpa azul pizarra con capitoné exterior en brazos y 3 asientos.',
    fullDesc:
      'El Sofá Alonso lleva el trabajo de tapicería por todos sus flancos: respaldo curvo capitoné, laterales exteriores totalmente capitoné y tres cojines de asiento estructurados con vivo perimetral sobre patas torneadas en madera oscura.',
    image: './images/sofa-alonso.jpg',
    leadTime: '12 a 15 días hábiles',
    colors: [
      { id: 'pizarra', name: 'Azul Pizarra', fabric: 'Felpa Pet-Friendly', hex: '#485B6B' },
      { id: 'grafito', name: 'Gris Marengo', fabric: 'Felpa Pet-Friendly', hex: '#3E4147' },
      { id: 'arena', name: 'Arena Neutro', fabric: 'Lino Belga', hex: '#CFC5B4' },
    ],
    sizes: [
      { id: 'std', label: '3 Cuerpos 200 × 85 cm', dimensions: '200 × 85 × 78 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Armazón sólido en pino seco en cámara al 8% de humedad',
      relleno: 'Cojines asiento HR 35 kg/m³ con cierre lavable oculto',
      tapiz: 'Felpa mate de trama cerrada anti-rasguños (80.000 ciclos)',
      patas: 'Patas cónicas torneadas en nogal oscuro',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-anis',
    sku: 'MV-ANI-007',
    name: 'Sofá Anís',
    category: 'Sofás',
    tag: 'Tuxedo 3 Cuerpos',
    basePrice: 449990,
    shortDesc:
      'Sofá Tuxedo de 3 cuerpos (200 × 85 cm) en terciopelo azul cielo con brazos altos rectos y capitoné exterior.',
    fullDesc:
      'Líneas arquitectónicas tipo Tuxedo donde respaldo y brazos altos comparten altura. El Sofá Anís (200 × 85 cm, 3 cuerpos) destaca por su asiento único continuo, capitoné interior y en caras exteriores, y dos cojines decorativos a tono.',
    image: './images/sofa-anis.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'cielo', name: 'Azul Cielo', fabric: 'Terciopelo Mate', hex: '#3D83D1' },
      { id: 'petroleo', name: 'Azul Petróleo', fabric: 'Terciopelo Mate', hex: '#234254' },
      { id: 'gris', name: 'Gris Plata', fabric: 'Terciopelo Mate', hex: '#9A9EA4' },
    ],
    sizes: [
      { id: '3c', label: '3 Cuerpos 200 × 85 cm', dimensions: '200 × 85 × 82 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Madera nativa seca en cámara con escuadras de alta carga',
      relleno: 'Colchón único HR 35 kg/m³ indeformable de comfort medio-firme',
      tapiz: 'Terciopelo antimanchas hidrófobo con cojines incluidos',
      patas: 'Patas cónicas torneadas en madera negra',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-adonay',
    sku: 'MV-ADO-008',
    name: 'Sofá Adonay',
    category: 'Sofás',
    tag: 'Bouclé & Caoba',
    basePrice: 379990,
    shortDesc:
      'Sofá moderno de 200 × 85 cm en bouclé gris perla con brazos curvos envolventes y detalles en madera caoba.',
    fullDesc:
      'Suavidad orgánica y diseño escultórico en 200 × 85 cm. El Sofá Adonay envuelve sus amplios brazos curvos en textura bouclé texturizada, acentuados por esquineros curvos en madera lustrada caoba y asiento corrido extra cómodo.',
    image: './images/sofa-adonay.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'perla', name: 'Gris Perla Bouclé', fabric: 'Bouclé Europeo', hex: '#C7C8C9' },
      { id: 'marfil', name: 'Marfil Cálido', fabric: 'Bouclé Europeo', hex: '#EAE4D8' },
      { id: 'topo', name: 'Gris Topo', fabric: 'Bouclé Europeo', hex: '#8F8A82' },
    ],
    sizes: [
      { id: 'std', label: 'Estándar 200 × 85 cm', dimensions: '200 × 85 × 76 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Armazón curvado en terciado estructural y madera nativa seca',
      relleno: 'Asiento continuo de espuma anatómica HR 35 + fibra siliconada',
      tapiz: 'Bouclé europeo de rizo denso con cojín mostaza y gris de regalo',
      patas: 'Esquineros decorativos en madera caoba lustrada a mano',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-inglaterra',
    sku: 'MV-ING-009',
    name: 'Sofá Inglaterra',
    category: 'Sofás',
    tag: 'Costura Vertical',
    basePrice: 389990,
    shortDesc:
      'Sofá contemporáneo de 200 × 85 cm en felpa gris acero con acanalado vertical continuo (channel tufted).',
    fullDesc:
      'Estética moderna de gajos verticales continuos desde el respaldo hasta la base frontal. Sus 200 × 85 cm aprovechan al máximo la superficie útil de descanso sobre sólidas patas cuadradas en nogal.',
    image: './images/sofa-inglaterra.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'acero', name: 'Gris Acero', fabric: 'Felpa Antimanchas', hex: '#767E87' },
      { id: 'carbon', name: 'Carbón Mate', fabric: 'Felpa Antimanchas', hex: '#3A3D42' },
      { id: 'arena', name: 'Beige Lino', fabric: 'Lino Belga', hex: '#CFC5B3' },
    ],
    sizes: [
      { id: 'std', label: 'Estándar 200 × 85 cm', dimensions: '200 × 85 × 76 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Madera nativa seca al 8% con cincha italiana entrelazada',
      relleno: 'Gajos individuales de espuma HR 35 recubiertos en guata 200 gr',
      tapiz: 'Felpa gris acero suave de fácil limpieza + 2 cojines crema',
      patas: 'Patas bloque rectangulares en nogal oscuro',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'comedor-gaviota',
    sku: 'MV-GAV-010',
    name: 'Comedor Gaviota',
    category: 'Comedores',
    tag: '8 Personas · 200×100',
    basePrice: 899990,
    shortDesc:
      'Comedor arquitectónico de 200 × 100 cm para 8 personas con base cruzada en X y 8 sillas capitoné.',
    fullDesc:
      'Juego de comedor completo para 8 personas con cubierta rectangular maciza de 200 × 100 cm sobre escultural pedestal doble en X. Incluye 6 sillas laterales y 2 sitiales de cabecera en terciopelo capitoné con tachas decorativas. Elige entre Madera Pino ($899.990) o Madera Castaño noble ($1.399.990).',
    image: './images/comedor-gaviota.jpg',
    leadTime: '15 a 20 días hábiles',
    colors: [
      { id: 'champana', name: 'Terciopelo Champaña', fabric: 'Terciopelo Antimanchas', hex: '#CFCBC4' },
      { id: 'arena', name: 'Beige Visón', fabric: 'Lino Belga', hex: '#B9AE9C' },
      { id: 'grafito', name: 'Gris Grafito', fabric: 'Terciopelo Antimanchas', hex: '#4B4E53' },
    ],
    sizes: [
      {
        id: 'pino',
        label: 'Madera Pino · $899.990',
        dimensions: '200 × 100 × 77 cm · 8 personas',
        priceDelta: 0,
      },
      {
        id: 'castano',
        label: 'Madera Castaño · $1.399.990',
        dimensions: '200 × 100 × 77 cm · 8 personas',
        priceDelta: 500000,
      },
    ],
    specs: {
      estructura: 'Mesa 200 × 100 cm en madera sólida de Pino o Castaño con base doble X',
      relleno: '8 sillas (6 laterales + 2 sitiales con brazos) en espuma HR 30',
      tapiz: 'Respaldos capitoné y tachas bronce en sillería; cubierta sellada poliuretano',
      patas: 'Sillería de madera maciza entintada a juego con la cubierta',
      garantia: '5 años en estructura de mesa y sillas',
    },
  },
  {
    id: 'sofa-velora',
    sku: 'MV-VEL-011',
    name: 'Sofá Velora',
    category: 'Sofás',
    tag: 'Diseño Orgánico 300×90',
    basePrice: 1199990,
    shortDesc:
      'Sofá modular curvo de 300 × 90 cm tapizado en lino bouclé marfil con península riñón y 6 cojines incluidos.',
    fullDesc:
      'Pieza escultórica de 300 × 90 cm dividida en dos módulos orgánicos de curvas suaves. Su península tipo riñón invita al descanso envolvente, acompañada por cuatro cojines cuadrados con pestaña y dos cojines esféricos centrales.',
    image: './images/sofa-velora.jpg',
    leadTime: '15 a 18 días hábiles',
    colors: [
      { id: 'marfil', name: 'Marfil Velora', fabric: 'Lino Bouclé Europeo', hex: '#DDD7CC' },
      { id: 'arena', name: 'Arena Tostada', fabric: 'Lino Bouclé Europeo', hex: '#C5B8A5' },
      { id: 'piedra', name: 'Gris Piedra', fabric: 'Lino Bouclé Europeo', hex: '#9D9C98' },
    ],
    sizes: [
      { id: 'std', label: 'Estándar 300 × 90 cm', dimensions: '300 × 90 × 76 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Terciado estructural curvado + madera nativa seca al 8%',
      relleno: 'Espuma HR 35 kg/m³ anatómica + fibra hueca siliconada',
      tapiz: 'Lino bouclé europeo antimanchas + 4 cojines cuadrados + 2 esféricos',
      patas: 'Base oculta con deslizadores de nivelación antideslizantes',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'respaldo-geometrico',
    sku: 'MV-RGE-012',
    name: 'Respaldo Geométrico',
    category: 'Respaldos',
    tag: '2 Plazas · Diseño Jacquard',
    basePrice: 170000,
    shortDesc:
      'Respaldo de cama para 2 plazas ($170.000) con costuras geométricas en X y tapiz jacquard beige.',
    fullDesc:
      'Respaldo moderno para cama de 2 plazas (150 × 135 × 10 cm) confeccionado con panelado geométrico en diagonal y centro vertical sobre lino jacquard texturizado. Listo para apoyar o anclar al muro.',
    image: './images/respaldo-geometrico.jpg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'beige-jacquard', name: 'Beige Jacquard', fabric: 'Lino Jacquard Europeo', hex: '#D4C8B8' },
      { id: 'arena', name: 'Arena Lisa', fabric: 'Lino Belga', hex: '#CFC3B2' },
      { id: 'grafito', name: 'Gris Grafito', fabric: 'Lino Belga', hex: '#4B4E53' },
    ],
    sizes: [
      { id: '2p', label: 'Para 2 Plazas (150 × 135 cm)', dimensions: '150 × 135 × 10 cm', priceDelta: 0 },
      { id: 'king', label: 'King (180 × 135 cm)', dimensions: '180 × 135 × 10 cm', priceDelta: 45000 },
    ],
    specs: {
      estructura: 'Tablero estructural en pino radiata seco en cámara',
      relleno: 'Espuma de alta densidad D30 + napa suavizada en cada paño',
      tapiz: 'Lino jacquard beige antimanchas con costuras hundidas de precisión',
      patas: 'Patas traseras en madera lustrada + sistema de anclaje mural incluido',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'respaldo-capitone',
    sku: 'MV-RCA-013',
    name: 'Respaldo Capitoné',
    category: 'Respaldos',
    tag: '2 Plazas · Tachas',
    basePrice: 120000,
    shortDesc:
      'Respaldo de cama para 2 plazas ($120.000) en ecocuero negro capitoné con marco abultado y tachas.',
    fullDesc:
      'Clásico respaldo capitoné para 2 plazas (150 × 135 × 11 cm) con marco perimetral ingleteado y tachas metálicas aplicadas en todo el contorno. Fácil limpieza y presencia elegante.',
    image: './images/respaldo-capitone.jpg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'negro', name: 'Ecocuero Negro', fabric: 'Cuero Ecológico Premium', hex: '#1F2022' },
      { id: 'conac', name: 'Café Coñac', fabric: 'Cuero Ecológico Premium', hex: '#6E3A24' },
      { id: 'marfil', name: 'Terciopelo Marfil', fabric: 'Terciopelo Antimanchas', hex: '#E0D9CD' },
    ],
    sizes: [
      { id: '2p', label: 'Para 2 Plazas (150 × 135 cm)', dimensions: '150 × 135 × 11 cm', priceDelta: 0 },
      { id: 'king', label: 'King (180 × 135 cm)', dimensions: '180 × 135 × 11 cm', priceDelta: 40000 },
    ],
    specs: {
      estructura: 'Bastidor reforzado en madera seca al 8% de humedad',
      relleno: 'Espuma D30 de alta resiliencia con capitoné profundo de botones',
      tapiz: 'Ecocuero negro mate lavable con doble fila perimetral de tachas',
      patas: 'Patas negras de apoyo firme + herrajes de fijación a pared',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'respaldo-princess',
    sku: 'MV-RPR-014',
    name: 'Respaldo Princess',
    category: 'Respaldos',
    tag: 'Silueta Corona · 2 Plazas',
    basePrice: 180000,
    shortDesc:
      'Respaldo Princess para 2 plazas ($180.000) con corona curva capitoné y marco en lino marfil.',
    fullDesc:
      'Nuestro diseño Princess para 2 plazas (150 × 140 × 11 cm) luce un remate superior en doble arco de corona, marco ribeteado y profundo capitoné artesanal en lino marfil antimanchas.',
    image: './images/respaldo-princess.jpg',
    leadTime: '10 a 12 días hábiles',
    colors: [
      { id: 'marfil', name: 'Lino Marfil', fabric: 'Lino Natural Easy-Clean', hex: '#DDD4C5' },
      { id: 'rosa', name: 'Rosa Palo', fabric: 'Terciopelo Antimanchas', hex: '#CBB1B0' },
      { id: 'perla', name: 'Gris Perla', fabric: 'Terciopelo Antimanchas', hex: '#B9BCBF' },
    ],
    sizes: [
      { id: '2p', label: 'Para 2 Plazas (150 × 140 cm)', dimensions: '150 × 140 × 11 cm', priceDelta: 0 },
      { id: 'king', label: 'King (180 × 140 cm)', dimensions: '180 × 140 × 11 cm', priceDelta: 45000 },
    ],
    specs: {
      estructura: 'Silueta corona calada en terciado estructural 18 mm',
      relleno: 'Espuma HR 32 kg/m³ con capitoné manual rombo a rombo',
      tapiz: 'Lino natural Easy-Clean suave al tacto con ribete perimetral',
      patas: 'Patas ocultas antideslizantes + anclaje mural',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'respaldo-acanalado',
    sku: 'MV-RAC-015',
    name: 'Respaldo Acanalado',
    category: 'Respaldos',
    tag: '2 Plazas · Gajos Verticales',
    basePrice: 170000,
    shortDesc:
      'Respaldo moderno para 2 plazas ($170.000) con 10 gajos verticales acolchados en lino arena.',
    fullDesc:
      'Líneas limpias y contemporáneas para 2 plazas (150 × 135 × 10 cm). Cada gajo vertical está acolchado de forma independiente para aportar volumen uniforme y fácil mantenimiento.',
    image: './images/respaldo-acanalado.jpg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'arena', name: 'Lino Arena', fabric: 'Lino Belga', hex: '#CFC3B2' },
      { id: 'grafito', name: 'Gris Grafito', fabric: 'Felpa Antimanchas', hex: '#43464B' },
      { id: 'marino', name: 'Azul Marino', fabric: 'Terciopelo Mate', hex: '#1F2F4C' },
    ],
    sizes: [
      { id: '2p', label: 'Para 2 Plazas (150 × 135 cm)', dimensions: '150 × 135 × 10 cm', priceDelta: 0 },
      { id: 'king', label: 'King (180 × 135 cm)', dimensions: '180 × 135 × 10 cm', priceDelta: 45000 },
    ],
    specs: {
      estructura: 'Madera nativa seca en cámara con escuadras de montaje',
      relleno: '10 canales verticales en espuma D30 recubierta en guata siliconada',
      tapiz: 'Lino belga arena tratado antimanchas (combinable con Banqueta Capitoné)',
      patas: 'Patas en madera lustrada + soportes de fijación',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'banqueta-baul',
    sku: 'MV-BAN-016',
    name: 'Banqueta Capitoné',
    category: 'Banquetas',
    tag: 'Pie de Cama · Baúl',
    basePrice: 249990,
    shortDesc:
      'Banqueta pie de cama ($249.990) en terciopelo azul marino con cubierta superior capitoné y patas de madera.',
    fullDesc:
      'Complemento ideal de dormitorio o vestidor (140 × 45 × 46 cm). Su cubierta superior acolchada luce capitoné artesanal con botones forrados al tono, montada sobre sólida estructura y patas inclinadas en madera oscura.',
    image: './images/banqueta-baul.jpg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'marino', name: 'Azul Marino', fabric: 'Terciopelo Mate', hex: '#1F2F4C' },
      { id: 'arena', name: 'Lino Arena', fabric: 'Lino Belga', hex: '#CFC3B2' },
      { id: 'esmeralda', name: 'Verde Bosque', fabric: 'Terciopelo Alemán', hex: '#1F4B3B' },
    ],
    sizes: [
      { id: 'std', label: 'Pie de Cama 140 × 45 cm', dimensions: '140 × 45 × 46 cm', priceDelta: 0 },
      { id: 'king', label: 'Formato King 160 × 45 cm', dimensions: '160 × 45 × 46 cm', priceDelta: 35000 },
    ],
    specs: {
      estructura: 'Pino seco en cámara reforzado con bastidor superior bisagrado',
      relleno: 'Espuma HR 35 kg/m³ en cubierta capitoné de alta durabilidad',
      tapiz: 'Terciopelo azul marino hidrófobo antimanchas',
      patas: 'Patas inclinadas en madera nogal oscuro sellada',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'mesa-centro-ovalada',
    sku: 'MV-MCO-017',
    name: 'Mesa de Centro Ovalada',
    category: 'Mesas de Centro',
    tag: 'Madera Acanalada · 100×50',
    basePrice: 190000,
    shortDesc:
      'Mesa de centro ovalada grande (100 × 50 cm · $190.000) con base tambor en listones de madera acanalada.',
    fullDesc:
      'Mesa de centro ovalada de 100 × 50 × 45 cm confeccionada en madera sólida barnizada a mano. Su cubierta redondeada tipo bullnose descansa sobre una base ovalada revestida íntegramente con listones verticales de madera acanalada.',
    image: './images/mesa-centro-ovalada.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'miel', name: 'Pino Miel Barnizado', fabric: 'Madera Sólida Sellada', hex: '#B67E47' },
      { id: 'natural', name: 'Pino Natural Mate', fabric: 'Madera Sólida Sellada', hex: '#CBB9A0' },
      { id: 'castano', name: 'Castaño Oscuro', fabric: 'Madera Sólida Sellada', hex: '#6B3D22' },
    ],
    sizes: [
      { id: 'std', label: 'Grande 100 × 50 cm', dimensions: '100 × 50 × 45 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Base tambor en listones torneados macizos de pino radiata o castaño',
      relleno: 'Cubierta sólida 4.2 cm espesor con canto bullnose suavizado',
      tapiz: 'Terminación poliuretano satinado resistente a humedad y uso diario',
      patas: 'Deslizadores protectores de fieltro en la base completa',
      garantia: '5 años en estructura de madera',
    },
  },
  {
    id: 'mesa-centro-redonda',
    sku: 'MV-MCR-018',
    name: 'Mesa de Centro Redonda',
    category: 'Mesas de Centro',
    tag: 'Madera Acanalada · Ø 50 cm',
    basePrice: 140000,
    shortDesc:
      'Mesa de centro redonda (50 cm de diámetro · $140.000) en madera sólida acanalada barnizada.',
    fullDesc:
      'Mesa lateral y de apoyo circular (Ø 50 × 45 cm alto) ideal para combinar en set junto a nuestra Mesa Ovalada o lucirse por sí sola. Base cilíndrica 360° de listones verticales macizos y cubierta redondeada barnizada.',
    image: './images/mesa-centro-redonda.jpg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'miel', name: 'Pino Miel Barnizado', fabric: 'Madera Sólida Sellada', hex: '#B67E47' },
      { id: 'natural', name: 'Pino Natural Mate', fabric: 'Madera Sólida Sellada', hex: '#CBB9A0' },
      { id: 'castano', name: 'Castaño Oscuro', fabric: 'Madera Sólida Sellada', hex: '#6B3D22' },
    ],
    sizes: [
      { id: 'std', label: 'Chica Ø 50 cm', dimensions: '50 cm diámetro × 45 cm alto', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Cilindro macizo rodeado de 32 listones verticales de madera',
      relleno: 'Cubierta circular sólida de 4.2 cm con borde redondeado',
      tapiz: 'Sellado poliuretano tono miel natural, mate o castaño a elección',
      patas: 'Base apoyada en fieltro antirrayaduras',
      garantia: '5 años en estructura de madera',
    },
  },
];
