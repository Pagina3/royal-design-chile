export type ProductCategory =
  | 'Sofás'
  | 'Comedores'
  | 'Respaldos'
  | 'Banquetas'
  | 'Puffs'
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
  compareAtPrice?: number;
  photoPending?: boolean;
  priceOnRequest?: boolean;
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
    tag: 'Colección Insignia · Resortes',
    basePrice: 449990,
    shortDesc:
      'Chesterfield clásico en 2 cuerpos ($449.990), 3 cuerpos ($479.990) o con capitoné en asiento ($489.990).',
    fullDesc:
      'Nuestro emblemático Chester Premium con resortes y espuma de alta densidad en felpa, tela lino impermeable o cuerina P.U. a elección. Disponible en 2 cuerpos ($449.990), 3 cuerpos ($479.990) o con capitoné completo en el asiento ($489.990).',
    image: './images/chester-premium.jpg',
    leadTime: '12 a 15 días hábiles',
    colors: [
      { id: 'conac', name: 'Cuero Coñac', fabric: 'Cuero Ecológico P.U.', hex: '#6E3A24', image: './images/chester-premium.jpg' },
    ],
    sizes: [
      { id: '2c', label: '2 Cuerpos 170 × 85 cm ($449.990)', dimensions: '170 × 85 × 78 cm', priceDelta: 0 },
      { id: '3c', label: '3 Cuerpos 200 × 85 cm ($479.990)', dimensions: '200 × 85 × 78 cm', priceDelta: 30000 },
      { id: 'cap-asiento', label: 'Con Capitoné en Asiento 200 × 85 cm ($489.990)', dimensions: '200 × 85 × 78 cm', priceDelta: 40000 },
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
    name: 'Chesterfield Élite (Colores)',
    category: 'Sofás',
    tag: 'Edición Patchwork',
    basePrice: 749990,
    shortDesc:
      'Diseño de autor en patchwork multicolor de rombos cosidos a mano con vivo turquesa y capitoné integral.',
    fullDesc:
      'Pieza única de declaración artística (200 × 85 cm). Cada rombo y panel frontal es ensamblado e hilvanado individualmente en nuestro taller, rematado con vivo de contraste turquesa en volutas y cenefa inferior abotonada.',
    image: './images/chester-colores.jpg',
    leadTime: '15 a 18 días hábiles',
    colors: [
      { id: 'patchwork', name: 'Patchwork Multicolor', fabric: 'Cuero & Gamuza Atelier', hex: '#C94A29', image: './images/chester-colores.jpg' },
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
    tag: 'Seccional 4 Cuerpos',
    basePrice: 649990,
    shortDesc:
      'Seccional en L estilo Chesterfield de 4 cuerpos (250 × 200 cm · $649.990) con espuma de alta densidad o resortes.',
    fullDesc:
      'El equilibrio perfecto entre amplitud, diseño clásico y máximo confort familiar. Seccional Chesterfield de 4 cuerpos en formato 250 × 200 cm ($649.990) en felpa, lino impermeable o cuerina.',
    image: './images/chester-seccional.jpg',
    leadTime: '14 a 18 días hábiles',
    colors: [
      { id: 'camel', name: 'Camel Tostado', fabric: 'Terciopelo Antimanchas', hex: '#9E7551', image: './images/chester-seccional.jpg' },
      { id: 'marfil', name: 'Marfil Crema', fabric: 'Lino Impermeable', hex: '#DFD8CC', image: './images/chester-seccional-marfil.jpg' },
    ],
    sizes: [
      { id: '4c', label: 'Seccional 4 Cuerpos 250 × 200 cm ($649.990)', dimensions: '250 × 200 × 78 cm', priceDelta: 0 },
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
    name: 'Chesterfield Básico / Tradicional',
    category: 'Sofás',
    tag: 'Clásico Acogedor',
    basePrice: 389990,
    shortDesc:
      'Chesterfield básico / tradicional de 3 cuerpos (200 × 85 cm · $389.990) en lino natural easy-clean.',
    fullDesc:
      'Luminoso, cálido y atemporal en formato 3 cuerpos de 200 × 85 cm ($389.990) con patas torneadas en madera natural y tapiz a elección.',
    image: './images/chester-tradicional.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'marfil', name: 'Marfil Arena', fabric: 'Lino Natural Easy-Clean', hex: '#D9D2C5', image: './images/chester-tradicional.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Estándar 3 Cuerpos 200 × 85 cm ($389.990)', dimensions: '200 × 85 × 78 cm', priceDelta: 0 },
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
    name: 'Chesterfield Estilo',
    category: 'Sofás',
    tag: '3 Cuerpos 210×85 · Super Soft',
    basePrice: 489990,
    shortDesc:
      'Sofá Chesterfield Estilo 3 cuerpos (210 × 85 cm) en densidad super soft, patas de madera y tapiz impermeable a elección.',
    fullDesc:
      'Sofá Chesterfield Estilo de 3 cuerpos en medidas 210 × 85 cm con espuma densidad super soft, asiento corrido capitoné y patas de madera. Tapiz impermeable y tonos a elección.',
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
        image: './images/chesterfit-esmeralda.jpg',
      },
    ],
    sizes: [
      { id: 'std', label: '3 Cuerpos 210 × 85 cm', dimensions: '210 × 85 × 80 cm', priceDelta: 0 },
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
    name: 'Chesterfield Alonso',
    category: 'Sofás',
    tag: 'Capitoné 360° · A Medida',
    basePrice: 469990,
    shortDesc:
      'Sofá Chesterfield Alonso de 200 × 85 cm (pedible a la medida) en felpa, tela lino impermeable o cuerina.',
    fullDesc:
      'El Sofá Chesterfield Alonso de 200 × 85 cm se puede pedir a la medida con tapiz a elección en felpa, tela lino impermeable o cuerina, respaldo curvo capitoné, laterales capitoné y 3 cojines de asiento.',
    image: './images/sofa-alonso.jpg',
    leadTime: '12 a 15 días hábiles',
    colors: [
      { id: 'pizarra', name: 'Azul Pizarra', fabric: 'Felpa Pet-Friendly', hex: '#485B6B', image: './images/sofa-alonso.jpg' },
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
    name: 'Chesterfield Anaís',
    category: 'Sofás',
    tag: '2 y 3 Cuerpos · Capitoné',
    basePrice: 349990,
    shortDesc:
      'Sofá Chesterfield Anaís en versión 2 cuerpos ($349.990) y 3 cuerpos ($489.990) con tapiz a elección.',
    fullDesc:
      'Líneas arquitectónicas tipo Tuxedo con asiento continuo de alto confort, capitoné interior y en caras exteriores, y tapiz a elección. Disponible en 2 cuerpos ($349.990) y 3 cuerpos ($489.990).',
    image: './images/sofa-anis.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'cielo', name: 'Azul Cielo', fabric: 'Terciopelo Mate', hex: '#3D83D1', image: './images/sofa-anis.jpg' },
    ],
    sizes: [
      { id: '2c', label: '2 Cuerpos 170 × 85 cm ($349.990)', dimensions: '170 × 85 × 82 cm', priceDelta: 0 },
      { id: '3c', label: '3 Cuerpos 200 × 85 cm ($489.990)', dimensions: '200 × 85 × 82 cm', priceDelta: 140000 },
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
    tag: 'Super Soft · Patas Madera',
    basePrice: 439990,
    shortDesc:
      'Elegante Sofá Adonay de 200 × 85 cm ($439.990) con densidad super soft, patas de madera y tapiz a elección.',
    fullDesc:
      'Suavidad orgánica y diseño escultórico en formato de 200 × 85 cm ($439.990), espuma de alta densidad súper suave, patas de madera y tapiz a elección.',
    image: './images/sofa-adonay.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'perla', name: 'Gris Perla Bouclé', fabric: 'Bouclé Europeo', hex: '#C7C8C9', image: './images/sofa-adonay.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Estándar 200 × 85 cm ($439.990)', dimensions: '200 × 85 × 76 cm', priceDelta: 0 },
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
    name: 'Sofá Inglaterra 3 Cuerpos',
    category: 'Sofás',
    tag: '3 Cuerpos · 200×85 cm',
    basePrice: 389990,
    shortDesc:
      'Elegante y ultra cómodo Sofá Inglaterra 3 cuerpos (200 × 85 cm · $389.990) con resortes y espuma súper soft.',
    fullDesc:
      'Diseño contemporáneo de patas de madera con resortes y espuma súper soft en formato 3 cuerpos de 200 × 85 cm ($389.990). Tapiz y tono a elección.',
    image: './images/sofa-inglaterra.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'acero', name: 'Gris Acero', fabric: 'Felpa Antimanchas', hex: '#767E87', image: './images/sofa-inglaterra.jpg' },
    ],
    sizes: [
      { id: '3c', label: '3 Cuerpos 200 × 85 cm ($389.990)', dimensions: '200 × 85 × 76 cm', priceDelta: 0 },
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
    tag: '6 y 8 Sillas · Base en X',
    basePrice: 789990,
    shortDesc:
      'Hermoso comedor Gaviota con diseño elegante en 6 personas ($789.990) u 8 personas ($890.000 Pino / $1.399.990 Castaño).',
    fullDesc:
      'Hermoso juego de comedor con diseño novedoso y elegante de base cruzada en X. Color del tapiz y tono de madera a elección en versiones de 6 personas ($789.990), 8 personas en Pino ($890.000) y 8 personas en Madera Castaño ($1.399.990).',
    image: './images/comedor-gaviota.jpg',
    leadTime: '15 a 20 días hábiles',
    colors: [
      { id: 'pino-grafito', name: 'Pino Natural · Sillas Gris Grafito', fabric: 'Madera Pino + Felpa Grafito', hex: '#4A494C', image: './images/comedor-gaviota.jpg' },
    ],
    sizes: [
      {
        id: '6s',
        label: '6 Personas · Madera Pino ($789.990)',
        dimensions: '160 × 100 × 77 cm · 6 sillas',
        priceDelta: 0,
      },
      {
        id: 'pino',
        label: '8 Personas · Madera Pino ($890.000)',
        dimensions: '200 × 100 × 77 cm · 8 sillas',
        priceDelta: 100010,
      },
      {
        id: 'castano',
        label: '8 Personas · Madera Castaño ($1.399.990)',
        dimensions: '200 × 100 × 77 cm · 8 sillas',
        priceDelta: 610000,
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
    basePrice: 1290990,
    shortDesc:
      'Sofá modular curvo de 300 × 90 cm tapizado en lino bouclé marfil con península riñón y 6 cojines incluidos.',
    fullDesc:
      'Pieza escultórica de 300 × 90 cm dividida en dos módulos orgánicos de curvas suaves. Su península tipo riñón invita al descanso envolvente, acompañada por cuatro cojines cuadrados con pestaña y dos cojines esféricos centrales.',
    image: './images/sofa-velora.jpg',
    leadTime: '15 a 18 días hábiles',
    colors: [
      { id: 'marfil', name: 'Marfil Velora', fabric: 'Lino Bouclé Europeo', hex: '#DDD7CC', image: './images/sofa-velora.jpg' },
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
      { id: 'beige-jacquard', name: 'Beige Jacquard', fabric: 'Lino Jacquard Europeo', hex: '#D4C8B8', image: './images/respaldo-geometrico.jpg' },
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
    tag: '2 Plazas · A Medida',
    basePrice: 120990,
    shortDesc:
      'Respaldo de cama 2 plazas ($120.990) en ecocuero o tapiz a elección. Puedes pedirlo en la medida que quieras.',
    fullDesc:
      'Clásico respaldo de cama 2 plazas ($120.990) con capitoné artesanal, marco perimetral ingleteado y tachas metálicas aplicadas en todo el contorno. También disponible a la medida que necesites y en tamaño King.',
    image: './images/respaldo-capitone.jpg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'negro', name: 'Ecocuero Negro', fabric: 'Cuero Ecológico Premium', hex: '#1F2022', image: './images/respaldo-capitone.jpg' },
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
    name: 'Respaldo Modelo Príncipe / Princess',
    category: 'Respaldos',
    tag: '2 Plazas a Super King',
    basePrice: 160000,
    compareAtPrice: 180000,
    shortDesc:
      'Respaldo de 2 plazas modelo Príncipe / Princess ($160.000, antes $180.000), tono y tela a elección.',
    fullDesc:
      'Nuestro diseño Modelo Príncipe / Princess luce un elegante remate superior en doble arco de corona, marco ribeteado y profundo capitoné artesanal con tono y tela a elección en 2 Plazas, King o Super King.',
    image: './images/respaldo-princess.jpg',
    leadTime: '10 a 12 días hábiles',
    colors: [
      { id: 'marfil', name: 'Lino Marfil', fabric: 'Lino Natural Easy-Clean', hex: '#DDD4C5', image: './images/respaldo-princess.jpg' },
    ],
    sizes: [
      { id: '2p', label: '2 Plazas (150 × 140 cm · $160.000)', dimensions: '150 × 140 × 11 cm', priceDelta: 0 },
      { id: 'king', label: 'King (180 × 140 cm · $180.000)', dimensions: '180 × 140 × 11 cm', priceDelta: 20000 },
      { id: 'superking', label: 'Super King (200 × 140 cm · $200.000)', dimensions: '200 × 140 × 11 cm', priceDelta: 40000 },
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
      { id: 'arena', name: 'Lino Arena', fabric: 'Lino Belga', hex: '#CFC3B2', image: './images/respaldo-acanalado.jpg' },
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
      { id: 'marino', name: 'Azul Marino', fabric: 'Terciopelo Mate', hex: '#1F2F4C', image: './images/banqueta-baul.jpg' },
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
    name: 'Mesa de Centro Aurora',
    category: 'Mesas de Centro',
    tag: 'Madera Acanalada · 100×50',
    basePrice: 189990,
    shortDesc:
      'Mesa de centro ovalada Aurora (100 × 50 cm · $189.990) con base tambor en listones de madera acanalada.',
    fullDesc:
      'Mesa de centro ovalada Aurora de 100 × 50 × 45 cm ($189.990) confeccionada en madera sólida barnizada a mano. Su cubierta redondeada tipo bullnose descansa sobre una base ovalada revestida íntegramente con listones verticales de madera acanalada.',
    image: './images/mesa-centro-ovalada.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'miel', name: 'Pino Miel Barnizado', fabric: 'Madera Sólida Sellada', hex: '#C98C47', image: './images/mesa-centro-ovalada.jpg' },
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
    name: 'Mesa de Centro Luna',
    category: 'Mesas de Centro',
    tag: 'Madera Acanalada · Ø 50 cm',
    basePrice: 159990,
    shortDesc:
      'Mesa de centro redonda Luna (50 cm de diámetro · $159.990) en madera sólida acanalada barnizada.',
    fullDesc:
      'Mesa lateral y de apoyo circular Luna (Ø 50 × 45 cm alto · $159.990) ideal para combinar en set junto a nuestra Mesa Aurora o lucirse por sí sola. Base cilíndrica 360° de listones verticales macizos y cubierta redondeada barnizada.',
    image: './images/mesa-centro-redonda.jpg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'miel', name: 'Pino Miel Barnizado', fabric: 'Madera Sólida Sellada', hex: '#C98C47', image: './images/mesa-centro-redonda.jpg' },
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
  {
    id: 'sofa-lucas',
    sku: 'MV-LUC-019',
    name: 'Sofá Lucas',
    category: 'Sofás',
    tag: 'Super Soft · Densidad Alta',
    basePrice: 389990,
    shortDesc:
      'Sofá Lucas de 200 × 85 cm ($389.990) con densidad super soft y alta densidad. Tapiz a elección.',
    fullDesc:
      'Sofá Lucas confeccionado a mano en taller propio (200 × 85 cm · $389.990) con combinación de espuma densidad alta y cubierta super soft. Puedes elegir tela, color y patas a tono.',
    image: './images/sofa-lucas-gris.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'gris-jaspeado', name: 'Gris Jaspeado', fabric: 'Tela Tejida Jaspeada', hex: '#787D84', image: './images/sofa-lucas-gris.jpg' },
      { id: 'blanco-marfil', name: 'Blanco Marfil', fabric: 'Felpa Suave Antimanchas', hex: '#E6E3DC', image: './images/sofa-lucas-marfil.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Estándar 200 × 85 cm', dimensions: '200 × 85 × 78 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Madera nativa chilena seca en cámara y reforzada',
      relleno: 'Espuma densidad alta + capa super soft envolvente',
      tapiz: 'Felpa, tela lino impermeable o cuerina a elección',
      patas: 'Patas en madera lustrada a elección',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-emilio',
    sku: 'MV-EMI-020',
    name: 'Sofá Emilio',
    category: 'Sofás',
    tag: 'Diseño Cuadrado 200×85',
    basePrice: 439990,
    shortDesc:
      'Sofá Emilio de líneas cuadradas (200 × 85 cm · $439.990) en densidad 24 y tapiz a elección.',
    fullDesc:
      'Sofá Emilio de corte cuadrado moderno en medidas 200 × 85 cm ($439.990), espuma densidad 24 de comfort firme y tapiz a elección.',
    image: './images/sofa-emilio-beige.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'beige-avellana', name: 'Beige Avellana', fabric: 'Tela Lino Tejida', hex: '#B2917B', image: './images/sofa-emilio-beige.jpg' },
      { id: 'gris-jaspeado', name: 'Gris Jaspeado', fabric: 'Tela Lino Tejida', hex: '#9BA0A6', image: './images/sofa-emilio-gris.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Estándar 200 × 85 cm', dimensions: '200 × 85 × 78 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Estructura en pino radiata seco en cámara',
      relleno: 'Espuma densidad 24 de alta resiliencia',
      tapiz: 'Tapiz y tono a elección entre nuestro muestrario',
      patas: 'Patas de madera sellada',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-nube',
    sku: 'MV-NUB-021',
    name: 'Sofá Nube',
    category: 'Sofás',
    tag: 'Línea Modular Orgánica',
    basePrice: 790990,
    shortDesc:
      'Sofá Nube de diseño envolvente extra mullido ($790.990) con tapiz y tono a elección a pedido.',
    fullDesc:
      'Sofá Nube ($790.990) de silueta blanda y profunda tipo lounge, tapizado a mano en bouclé, lino impermeable o terciopelo según tu espacio.',
    image: './images/sofa-nube.jpg',
    leadTime: '12 a 16 días hábiles',
    colors: [
      { id: 'boucle-arena', name: 'Bouclé Arena', fabric: 'Bouclé Europeo', hex: '#D8C6AC', image: './images/sofa-nube.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Estándar 240 × 100 cm', dimensions: '240 × 100 × 76 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Madera nativa reforzada y terciado estructural curvado',
      relleno: 'Espuma HR súper soft + napa siliconada efecto nube',
      tapiz: 'Bouclé europeo, lino impermeable o felpa a elección',
      patas: 'Base baja con deslizadores ocultos',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-milan',
    sku: 'MV-MIL-022',
    name: 'Sofá Modelo Milán',
    category: 'Sofás',
    tag: '190×85 · Resortes & Tachas',
    basePrice: 390000,
    shortDesc:
      'Elegante Sofá Modelo Milán (190 × 85 cm · $390.000) con resortes, zócalo de madera y finos detalles de tachas.',
    fullDesc:
      'Sofá Modelo Milán de 190 × 85 cm ($390.000) con cojines de resortes y espuma de alta densidad, base con patas y zócalo de madera decorado con finas tachas. Tapiz y tonos a elección.',
    image: './images/sofa-milan.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'gris-acero', name: 'Gris Acero', fabric: 'Terciopelo Antimanchas', hex: '#606873', image: './images/sofa-milan.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Estándar 190 × 85 cm', dimensions: '190 × 85 × 78 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Armazón en madera nativa con zócalo visto y detalle de tachas',
      relleno: 'Cojines con resortes + espuma de alta densidad',
      tapiz: 'Tapiz y tono a elección',
      patas: 'Patas y zócalo en madera lustrada',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-cama',
    sku: 'MV-SCA-024',
    name: 'Sofá Cama',
    category: 'Sofás',
    tag: '3 Posiciones · Con Pocket',
    basePrice: 789990,
    shortDesc:
      'Sofá Cama de 3 posiciones ($789.990) con mecanismo de fierro y asiento relleno con pocket.',
    fullDesc:
      'Sofá Cama versátil ($789.990) equipado con mecanismo metálico reforzado de 3 posiciones reclinables y asiento con resortes pocket. Color de tapiz a elección.',
    image: './images/sofa-cama-azul.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'azul-marino', name: 'Azul Marino', fabric: 'Felpa Antimanchas', hex: '#1E3A78', image: './images/sofa-cama-azul.jpg' },
      { id: 'gris-grafito', name: 'Gris Grafito', fabric: 'Felpa Antimanchas', hex: '#5E636A', image: './images/sofa-cama-gris.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Estándar 190 × 85 cm (3 Posiciones)', dimensions: '190 × 85 × 80 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Mecanismo de fierro reforzado de 3 posiciones + madera seca',
      relleno: 'Asiento relleno con resortes pocket de soporte independiente',
      tapiz: 'Color de tapiz a elección',
      patas: 'Patas de madera o metálicas según terminación',
      garantia: '5 años en estructura · 2 años en mecanismo y tapicería',
    },
  },
  {
    id: 'sofa-nizza',
    sku: 'MV-NIZ-026',
    name: 'Sofá Nizza',
    category: 'Sofás',
    tag: 'Densidad Super Soft · 200×85',
    basePrice: 449990,
    shortDesc:
      'Sofá Nizza de 200 × 85 cm ($449.990) con densidad super soft y tapiz en lino beige o tono a elección.',
    fullDesc:
      'Sofá Nizza de 200 × 85 cm ($449.990), modelo insignia del taller con acolchado densidad super soft y tapizado en lino beige impermeable o tono a pedido.',
    image: './images/sofa-nizza.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'lino-beige', name: 'Lino Beige', fabric: 'Lino Natural Impermeable', hex: '#D3C4AE', image: './images/sofa-nizza.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Estándar 200 × 85 cm', dimensions: '200 × 85 × 78 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Armazón en madera nativa seca en cámara',
      relleno: 'Espuma densidad super soft de alta recuperación',
      tapiz: 'Tapiz y tonos a elección',
      patas: 'Patas en madera sólida sellada',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'poltronas-capitone',
    sku: 'MV-POL-027',
    name: 'Poltronas Talladas Capitoné',
    category: 'Sofás',
    tag: 'Pack 2 Poltronas · Tapiz y Barniz a Elección',
    basePrice: 349990,
    shortDesc:
      'Pack 2 poltronas talladas capitoné ($349.990) tapizadas en felpa, lino impermeable o cuerina con barniz de madera a elección.',
    fullDesc:
      'Pack 2 Poltronas Talladas Capitoné ($349.990) con trabajo artesanal de botones profundos y volutas clásicas talladas en madera. Puedes elegir color de tapiz y tono de barniz.',
    image: './images/poltrona-gris-blanca.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'gris-blanca', name: 'Gris Grafito · Madera Blanca', fabric: 'Felpa Antimanchas', hex: '#565250', image: './images/poltrona-gris-blanca.jpg' },
      { id: 'marfil-blanca', name: 'Blanco Marfil · Madera Blanca', fabric: 'Felpa / Lino Impermeable', hex: '#E5E2DA', image: './images/poltrona-marfil-blanca.jpg' },
      { id: 'gris-negra', name: 'Gris Grafito · Madera Negra', fabric: 'Felpa Antimanchas', hex: '#3B3A3A', image: './images/poltrona-gris-negra.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Pack 2 Poltronas Talladas Capitoné ($349.990)', dimensions: '90 × 85 × 78 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Estructura en madera nativa chilena barnizable a elección',
      relleno: 'Espuma HR 35 kg/m³ con capitoné tradicional profundo',
      tapiz: 'Tela felpa, tela lino impermeable o cuerina',
      patas: 'Patas torneadas en barniz natural, miel o nogal a elección',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'comedor-pata-torneada',
    sku: 'MV-CPT-028',
    name: 'Comedor Pata Torneada',
    category: 'Comedores',
    tag: '6 y 8 Sillas · Estilo Clásico',
    basePrice: 849990,
    shortDesc:
      'Comedor clásico con patas torneadas trabajadas y cubierta de madera sólida: 6 personas ($849.990) u 8 personas ($950.000).',
    fullDesc:
      'Clásico y sofisticado Comedor Modelo Pata Torneada con patas torneadas trabajadas y calidez en su cubierta de madera. Elige tapiz de sillería y tono de madera en versión de 6 personas ($849.990) u 8 personas ($950.000).',
    image: './images/comedor-pata-torneada.jpg',
    leadTime: '15 a 20 días hábiles',
    colors: [
      { id: 'miel-blanco-marfil', name: 'Cubierta Miel · Base Blanca · Sillas Marfil', fabric: 'Madera Sellada + Tapiz Marfil', hex: '#E5DEC9', image: './images/comedor-pata-torneada.jpg' },
    ],
    sizes: [
      { id: '6s', label: '6 Personas · Madera y Tapiz a elección ($849.990)', dimensions: '160 × 100 × 77 cm · 6 sillas', priceDelta: 0 },
      { id: '8s', label: '8 Personas · Madera y Tapiz a elección ($950.000)', dimensions: '200 × 100 × 77 cm · 8 sillas', priceDelta: 100010 },
    ],
    specs: {
      estructura: 'Mesa rectangular con patas torneadas macizas y cubierta sellada',
      relleno: 'Sillería tapizada en espuma de alta densidad HR 30',
      tapiz: 'Tapiz y tono de madera a elección',
      patas: 'Patas torneadas artesanales selladas en poliuretano',
      garantia: '5 años en estructura de mesa y sillas',
    },
  },
  {
    id: 'respaldo-royal',
    sku: 'MV-RRO-029',
    name: 'Respaldo Modelo Royal',
    category: 'Respaldos',
    tag: 'Capitoné Marco Liso · 2P a S. King',
    basePrice: 150000,
    shortDesc:
      'Imponente respaldo con capitoné tradicional y marco liso: 2 plazas ($150.000), King ($160.000) o Super King ($170.000).',
    fullDesc:
      'Imponente. Su diseño con capitoné tradicional y marco liso enmarca tu cama de forma majestuosa, siendo el protagonista absoluto de tu dormitorio. Tapiz y tonos a elección.',
    image: './images/respaldo-royal.jpg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'negro', name: 'Ecocuero Negro', fabric: 'Ecocuero con Tachas', hex: '#1E1F21', image: './images/respaldo-royal.jpg' },
    ],
    sizes: [
      { id: '2p', label: '2 Plazas (150 × 135 cm · $150.000)', dimensions: '150 × 135 × 10 cm', priceDelta: 0 },
      { id: 'king', label: 'King (180 × 135 cm · $160.000)', dimensions: '180 × 135 × 10 cm', priceDelta: 10000 },
      { id: 'superking', label: 'Super King (200 × 135 cm · $170.000)', dimensions: '200 × 135 × 10 cm', priceDelta: 20000 },
    ],
    specs: {
      estructura: 'Tablero estructural en pino seco en cámara',
      relleno: 'Capitoné tradicional profundo con marco liso acolchado',
      tapiz: 'Tapiz y tonos a elección',
      patas: 'Patas traseras firmes + soportes murales',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'respaldo-sofia',
    sku: 'MV-RSO-030',
    name: 'Respaldo Modelo Sofía',
    category: 'Respaldos',
    tag: 'Geométrico Acolchado · 2P a S. King',
    basePrice: 180000,
    shortDesc:
      'Vanguardista respaldo geométrico acolchado: 2 plazas ($180.000), King ($190.000) o Super King ($200.000).',
    fullDesc:
      'Vanguardista. Su original diseño geométrico acolchado convierte tu cama en el centro de todas las miradas, brindando modernidad y descanso inigualable. Tapiz y tonos a elección.',
    image: './images/respaldo-sofia.jpg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'gris-arena', name: 'Gris & Arena Geométrico', fabric: 'Lino Tejido Antimanchas', hex: '#9E9890', image: './images/respaldo-sofia.jpg' },
    ],
    sizes: [
      { id: '2p', label: '2 Plazas (150 × 135 cm · $180.000)', dimensions: '150 × 135 × 10 cm', priceDelta: 0 },
      { id: 'king', label: 'King (180 × 135 cm · $190.000)', dimensions: '180 × 135 × 10 cm', priceDelta: 10000 },
      { id: 'superking', label: 'Super King (200 × 135 cm · $200.000)', dimensions: '200 × 135 × 10 cm', priceDelta: 20000 },
    ],
    specs: {
      estructura: 'Bastidor reforzado en madera seca en cámara',
      relleno: 'Paños geométricos acolchados en espuma D30',
      tapiz: 'Tapiz y tonos a elección',
      patas: 'Patas ocultas y sistema de anclaje',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'respaldo-mia',
    sku: 'MV-RMI-031',
    name: 'Respaldo Modelo Mía',
    category: 'Respaldos',
    tag: 'Curvas Suaves · 2P a S. King',
    basePrice: 160000,
    shortDesc:
      'Hermoso respaldo de curvas suaves y elegantes: 2 plazas ($160.000), King ($170.000) o Super King ($180.000).',
    fullDesc:
      'Hermoso. Su diseño elegante y curvas suaves les dará un toque romántico y sofisticado a tu dormitorio. Tapiz y tonos a elección.',
    image: './images/respaldo-mia.jpg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'beige-floral', name: 'Beige Floral Jacquard', fabric: 'Lino Jacquard Floral', hex: '#C7BFB1', image: './images/respaldo-mia.jpg' },
    ],
    sizes: [
      { id: '2p', label: '2 Plazas (150 × 138 cm · $160.000)', dimensions: '150 × 138 × 10 cm', priceDelta: 0 },
      { id: 'king', label: 'King (180 × 138 cm · $170.000)', dimensions: '180 × 138 × 10 cm', priceDelta: 10000 },
      { id: 'superking', label: 'Super King (200 × 138 cm · $180.000)', dimensions: '200 × 138 × 10 cm', priceDelta: 20000 },
    ],
    specs: {
      estructura: 'Silueta curva calada en terciado estructural 18 mm',
      relleno: 'Espuma HR 32 de alta recuperación',
      tapiz: 'Tapiz y tonos a elección',
      patas: 'Patas traseras en madera lustrada',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'respaldo-florencia',
    sku: 'MV-RFL-032',
    name: 'Respaldo Modelo Florencia',
    category: 'Respaldos',
    tag: 'Con Tachas · 2P a S. King',
    basePrice: 160000,
    photoPending: true,
    shortDesc:
      'Imponente respaldo con detalles de tachas: 2 plazas ($160.000), King ($170.000) o Super King ($180.000).',
    fullDesc:
      'Imponente. Su diseño con detalles de tachas aportará un estilo majestuoso y de revista a tu habitación. Tapiz y tonos a elección.',
    image: './images/foto-pendiente.svg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'a-eleccion', name: 'Tapiz a elección (foto pendiente)', fabric: 'Tapiz a elección', hex: '#CFC5B4' },
    ],
    sizes: [
      { id: '2p', label: '2 Plazas (150 × 135 cm · $160.000)', dimensions: '150 × 135 × 11 cm', priceDelta: 0 },
      { id: 'king', label: 'King (180 × 135 cm · $170.000)', dimensions: '180 × 135 × 11 cm', priceDelta: 10000 },
      { id: 'superking', label: 'Super King (200 × 135 cm · $180.000)', dimensions: '200 × 135 × 11 cm', priceDelta: 20000 },
    ],
    specs: {
      estructura: 'Madera nativa seca en cámara con contorno claveteado',
      relleno: 'Espuma D30 de confort firme + napa siliconada',
      tapiz: 'Tapiz y tonos a elección + aplicación manual de tachas',
      patas: 'Patas de apoyo y fijación trasera',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'respaldo-antonia',
    sku: 'MV-RAN-033',
    name: 'Respaldo Modelo Antonia',
    category: 'Respaldos',
    tag: 'Cojines Diagonales · 2P a S. King',
    basePrice: 170000,
    shortDesc:
      'Respaldo moderno de cojines diagonales asimétricos: 2 plazas ($170.000), King ($180.000) o Super King ($190.000).',
    fullDesc:
      'Elegante respaldo moderno. Su diseño de cojines diagonales asimétricos le dará un toque vanguardista y distintivo a tu habitación. Tapiz y tonos a elección.',
    image: './images/respaldo-antonia.jpg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'verde-esmeralda', name: 'Verde Esmeralda', fabric: 'Terciopelo Antimanchas', hex: '#113D35', image: './images/respaldo-antonia.jpg' },
    ],
    sizes: [
      { id: '2p', label: '2 Plazas (150 × 135 cm · $170.000)', dimensions: '150 × 135 × 10 cm', priceDelta: 0 },
      { id: 'king', label: 'King (180 × 135 cm · $180.000)', dimensions: '180 × 135 × 10 cm', priceDelta: 10000 },
      { id: 'superking', label: 'Super King (200 × 135 cm · $190.000)', dimensions: '200 × 135 × 10 cm', priceDelta: 20000 },
    ],
    specs: {
      estructura: 'Tablero estructural reforzado en pino seco',
      relleno: 'Paños diagonales independientes en espuma D30',
      tapiz: 'Tapiz y tonos a elección',
      patas: 'Patas ocultas de soporte + anclaje',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'respaldo-paula',
    sku: 'MV-RPA-034',
    name: 'Respaldo Paula',
    category: 'Respaldos',
    tag: '2 Plazas · Tono Crudo',
    basePrice: 180000,
    photoPending: true,
    shortDesc:
      'Respaldo Paula de 2 plazas ($180.000) en elegante tono crudo o tapiz y color a elección.',
    fullDesc:
      'Respaldo Paula de 2 plazas ($180.000) en tono crudo luminoso y cálido, disponible también en otros tonos y telas bajo pedido.',
    image: './images/foto-pendiente.svg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'a-eleccion', name: 'Tapiz a elección (foto pendiente)', fabric: 'Tapiz a elección', hex: '#CFC5B4' },
    ],
    sizes: [
      { id: '2p', label: '2 Plazas · Tono Crudo / A Elección ($180.000)', dimensions: '150 × 135 × 10 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Madera nativa seca en cámara',
      relleno: 'Espuma HR de confort envolvente + napa suavizada',
      tapiz: 'Tono crudo natural o tapiz a elección',
      patas: 'Patas de madera lustrada + anclaje incluido',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'respaldo-imperial',
    sku: 'MV-RIM-035',
    name: 'Respaldo Imperial',
    category: 'Respaldos',
    tag: 'Capitoné & Doble Tacha · 1P a S. King',
    basePrice: 85990,
    shortDesc:
      'Respaldo capitoné enmarcado por doble línea de tachuelas decorativas: desde 1 plaza ($85.990) hasta Super King ($149.990).',
    fullDesc:
      'Un diseño que refleja lujo, carácter y sofisticación. Nuestro respaldo Imperial destaca por su tapizado capitoné enmarcado por una doble línea de tachuelas decorativas, aportando distinción y elegancia a tu dormitorio.',
    image: './images/respaldo-imperial.jpg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'azul-acero', name: 'Azul Acero', fabric: 'Felpa Antimanchas', hex: '#4B6382', image: './images/respaldo-imperial.jpg' },
    ],
    sizes: [
      { id: '1p', label: '1 Plaza (105 × 135 cm · $85.990)', dimensions: '105 × 135 × 10 cm', priceDelta: 0 },
      { id: '15p', label: '1½ Plaza (120 × 135 cm · $95.990)', dimensions: '120 × 135 × 10 cm', priceDelta: 10000 },
      { id: '2p', label: '2 Plazas (150 × 135 cm · $129.990)', dimensions: '150 × 135 × 10 cm', priceDelta: 44000 },
      { id: 'king', label: 'King (180 × 135 cm · $139.990)', dimensions: '180 × 135 × 10 cm', priceDelta: 54000 },
      { id: 'superking', label: 'Super King (200 × 135 cm · $149.990)', dimensions: '200 × 135 × 10 cm', priceDelta: 64000 },
    ],
    specs: {
      estructura: 'Bastidor reforzado en madera nativa seca en cámara',
      relleno: 'Capitoné artesanal profundo en espuma HR D30',
      tapiz: 'Tapiz y tono a elección con doble línea de tachuelas',
      patas: 'Patas ocultas firmes + anclaje mural',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'respaldo-reina',
    sku: 'MV-RRE-036',
    name: 'Respaldo Reina',
    category: 'Respaldos',
    tag: 'Silueta Envolvente · 1P a S. King',
    basePrice: 115990,
    shortDesc:
      'Respaldo Reina en capitoné con laterales curvos envolventes: desde 1 plaza ($115.990) hasta Super King ($205.990).',
    fullDesc:
      'Majestuosidad y sofisticación en cada detalle. Nuestro respaldo Reina destaca por su elegante tapiz capitoné, su silueta envolvente y sus laterales curvos, convirtiéndose en el protagonista de tu dormitorio.',
    image: './images/respaldo-reina.jpg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'verde-esmeralda', name: 'Verde Esmeralda', fabric: 'Terciopelo Antimanchas', hex: '#0D6B68', image: './images/respaldo-reina.jpg' },
    ],
    sizes: [
      { id: '1p', label: '1 Plaza (105 × 140 cm · $115.990)', dimensions: '105 × 140 × 14 cm', priceDelta: 0 },
      { id: '15p', label: '1½ Plaza (120 × 140 cm · $135.990)', dimensions: '120 × 140 × 14 cm', priceDelta: 20000 },
      { id: '2p', label: '2 Plazas (150 × 140 cm · $185.990)', dimensions: '150 × 140 × 14 cm', priceDelta: 70000 },
      { id: 'king', label: 'King (180 × 140 cm · $195.990)', dimensions: '180 × 140 × 14 cm', priceDelta: 80000 },
      { id: 'superking', label: 'Super King (200 × 140 cm · $205.990)', dimensions: '200 × 140 × 14 cm', priceDelta: 90000 },
    ],
    specs: {
      estructura: 'Madera nativa seca con laterales curvos en terciado 18 mm',
      relleno: 'Capitoné profundo en espuma HR 32 kg/m³',
      tapiz: 'Terciopelo o lino impermeable a elección',
      patas: 'Base de apoyo firme + anclaje incluido',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'respaldo-victoria',
    sku: 'MV-RVI-037',
    name: 'Respaldo Victoria',
    category: 'Respaldos',
    tag: 'Curvas Clásicas · 1P a S. King',
    basePrice: 99990,
    shortDesc:
      'Respaldo liso de curvas delicadas y marco con relieve: desde 1 plaza ($99.990) hasta Super King ($180.000).',
    fullDesc:
      'La combinación perfecta entre elegancia y sofisticación. Nuestro respaldo Victoria destaca por su silueta de curvas delicadas, tapizado liso y marco decorativo con relieve, aportando calidez y personalidad a tu dormitorio.',
    image: './images/respaldo-victoria.jpg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'terracota-burdeo', name: 'Terracota Burdeo', fabric: 'Terciopelo Antimanchas', hex: '#8A2B16', image: './images/respaldo-victoria.jpg' },
    ],
    sizes: [
      { id: '1p', label: '1 Plaza (105 × 140 cm · $99.990)', dimensions: '105 × 140 × 10 cm', priceDelta: 0 },
      { id: '15p', label: '1½ Plaza (120 × 140 cm · $119.990)', dimensions: '120 × 140 × 10 cm', priceDelta: 20000 },
      { id: '2p', label: '2 Plazas (150 × 140 cm · $160.000)', dimensions: '150 × 140 × 10 cm', priceDelta: 60010 },
      { id: 'king', label: 'King (180 × 140 cm · $170.000)', dimensions: '180 × 140 × 10 cm', priceDelta: 70010 },
      { id: 'superking', label: 'Super King (200 × 140 cm · $180.000)', dimensions: '200 × 140 × 10 cm', priceDelta: 80010 },
    ],
    specs: {
      estructura: 'Silueta calada en terciado estructural 18 mm y madera seca',
      relleno: 'Tapizado liso acolchado en espuma HR D30 + napa',
      tapiz: 'Terciopelo, felpa o lino a elección',
      patas: 'Patas ocultas + soportes murales',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'comedor-capri',
    sku: 'MV-CAP-038',
    name: 'Comedor Capri',
    category: 'Comedores',
    tag: '6 y 8 Personas · Cubierta Vidrio',
    basePrice: 749990,
    shortDesc:
      'Elegante comedor Capri con base blanca, cubierta de vidrio y sillas capitoné con tachas: 6 personas ($749.990) u 8 personas ($949.990).',
    fullDesc:
      'Elegancia y sofisticación en cada detalle. Su diseño combina líneas clásicas con cubierta de vidrio templado sobre mesa de madera laqueada y sillería capitoné con tachas decorativas. Disponible en 6 personas ($749.990) y 8 personas ($949.990).',
    image: './images/comedor-capri.jpg',
    leadTime: '15 a 20 días hábiles',
    colors: [
      { id: 'blanco-marino', name: 'Base Blanca · Sillas Azul Marino', fabric: 'Madera Laqueada + Felpa Azul', hex: '#23446B', image: './images/comedor-capri.jpg' },
    ],
    sizes: [
      { id: '6p', label: '6 Personas · Cubierta Vidrio ($749.990)', dimensions: '160 × 100 × 77 cm · 6 sillas', priceDelta: 0 },
      { id: '8p', label: '8 Personas · Cubierta Vidrio ($949.990)', dimensions: '200 × 100 × 77 cm · 8 sillas', priceDelta: 200000 },
    ],
    specs: {
      estructura: 'Mesa maciza laqueada con cubierta de vidrio templado',
      relleno: 'Sillas con respaldo capitoné y espuma HR 30',
      tapiz: 'Felpa antimanchas con tachas decorativas plateadas',
      patas: 'Patas torneadas en madera laqueada a juego',
      garantia: '5 años en estructura de mesa y sillas',
    },
  },
  {
    id: 'mesa-cuadrada-capitone',
    sku: 'MV-MCC-039',
    name: 'Mesa Cuadrada Capitoné',
    category: 'Mesas de Centro',
    tag: '80×80 cm · Capitoné Artesanal',
    basePrice: 210990,
    shortDesc:
      'Mesa de centro otomana cuadrada de 80 × 80 cm ($210.990) con capitoné profundo y patas de madera oscura.',
    fullDesc:
      'Mesa de centro cuadrada tapizada estilo otomana (80 × 80 × 42 cm · $210.990) con capitoné artesanal abotonado, vivo perimetral prolijo y patas de madera oscura. Tapiz y tono a elección.',
    image: './images/mesa-cuadrada-capitone.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'gris-perla', name: 'Gris Perla', fabric: 'Terciopelo Antimanchas', hex: '#B0B6BF', image: './images/mesa-cuadrada-capitone.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Cuadrada 80 × 80 cm ($210.990)', dimensions: '80 × 80 × 42 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Estructura reforzada en madera seca en cámara',
      relleno: 'Espuma HR 35 kg/m³ con capitoné artesanal profundo',
      tapiz: 'Terciopelo, felpa o lino impermeable a elección',
      patas: 'Patas cónicas en madera nogal oscuro',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'puff-capitone',
    sku: 'MV-PFC-040',
    name: 'Puff Capitoné',
    category: 'Puffs',
    tag: 'Redondo Capitoné · Ø 90 cm',
    basePrice: 179990,
    shortDesc:
      'Puff redondo capitoné ($179.990) tapizado a mano con botones profundos. Ideal como apoyo o mesa auxiliar.',
    fullDesc:
      'Puff redondo de presencia generosa (Ø 90 × 42 cm · $179.990) con cubierta superior capitoné artesanal, terminación con vivo perimetral y tapiz a elección.',
    image: './images/puff-capitone-gris.jpg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'gris-perla', name: 'Gris Perla · Patas Cromadas', fabric: 'Terciopelo Antimanchas', hex: '#C8CACF', image: './images/puff-capitone-gris.jpg' },
      { id: 'beige-arena', name: 'Beige Arena', fabric: 'Lino Tejido Antimanchas', hex: '#D5C9B9', image: './images/puff-capitone-beige.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Estándar Ø 90 × 42 cm ($179.990)', dimensions: 'Ø 90 × 42 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Cilindro estructural en terciado y pino seco en cámara',
      relleno: 'Espuma HR 35 kg/m³ con capitoné profundo de botones',
      tapiz: 'Terciopelo o lino Easy-Clean a elección',
      patas: 'Patas cromadas o base oculta según terminación',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'puff-capitone-giratorio',
    sku: 'MV-PFG-041',
    name: 'Puff Capitoné Giratorio',
    category: 'Puffs',
    tag: 'Base Giratoria · Tachas Plata',
    basePrice: 189990,
    shortDesc:
      'Puff redondo capitoné con base giratoria ($189.990) y borde inferior rematado con tachas metálicas.',
    fullDesc:
      'Puff redondo giratorio (Ø 90 × 44 cm · $189.990) con cubierta capitoné profunda, suave movimiento giratorio 360° y terminación inferior con tachas plateadas.',
    image: './images/puff-capitone-giratorio.jpg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'verde-petroleo', name: 'Verde Petróleo · Tachas Plata', fabric: 'Terciopelo Antimanchas', hex: '#0D5E63', image: './images/puff-capitone-giratorio.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Giratorio Ø 90 × 44 cm ($189.990)', dimensions: 'Ø 90 × 44 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Base metálica giratoria 360° + armazón en madera seca',
      relleno: 'Espuma HR 35 kg/m³ de alta recuperación',
      tapiz: 'Terciopelo antimanchas con tachas plateadas aplicadas a mano',
      patas: 'Base giratoria oculta con protectores de piso',
      garantia: '5 años en estructura · 2 años en mecanismo y tapicería',
    },
  },
  {
    id: 'poltronas-lisas-capitone',
    sku: 'MV-PLC-042',
    name: 'Poltronas Lisas Capitoné',
    category: 'Sofás',
    tag: 'Pack 2 Poltronas · Brazos Madera',
    basePrice: 299990,
    shortDesc:
      'Pack 2 poltronas lisas capitoné ($299.990) con envolvente respaldo curvo, tachas sutiles y brazos en madera.',
    fullDesc:
      'Pack 2 poltronas lisas capitoné ($299.990) de diseño envolvente, respaldo abotonado y estilizados brazos y patas de madera sólida barnizada. Tapiz y tono de madera a elección.',
    image: './images/poltrona-lisa-marfil.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'marfil-miel', name: 'Marfil Crema · Madera Miel', fabric: 'Lino Natural Antimanchas', hex: '#DDD4C6', image: './images/poltrona-lisa-marfil.jpg' },
      { id: 'mostaza-negra', name: 'Mostaza Dorado · Madera Negra', fabric: 'Terciopelo Antimanchas', hex: '#C58C17', image: './images/poltrona-lisa-mostaza.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Pack 2 Poltronas Lisas Capitoné ($299.990)', dimensions: '78 × 76 × 78 cm c/u', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Madera nativa sólida con patas y brazos barnizados',
      relleno: 'Espuma HR 35 kg/m³ en asiento y respaldo capitoné',
      tapiz: 'Lino o terciopelo antimanchas con detalle de tachas',
      patas: 'Madera tono miel o negro mate a elección',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'chesterfield-basico-4c',
    sku: 'MV-CB4-043',
    name: 'Chesterfield Básico 4 Cuerpos',
    category: 'Sofás',
    tag: '4 Cuerpos 250×85 · Resortes Pocket',
    basePrice: 489990,
    shortDesc:
      'Sofá Chesterfield básico de 4 cuerpos (250 × 85 cm · $489.990) con resortes pocket y espuma Super Soft.',
    fullDesc:
      'El sofá Chesterfield básico combina la elegancia del diseño clásico con la comodidad contemporánea. Sus brazos redondeados, respaldo y brazos con capitoné y asientos lisos con resortes pocket y espuma Super Soft aportan distinción y calidez a tu hogar.',
    image: './images/chesterfield-basico-4c.jpg',
    leadTime: '12 a 15 días hábiles',
    colors: [
      { id: 'blanco-marfil', name: 'Blanco Marfil', fabric: 'Lino Natural Easy-Clean', hex: '#E6E2DC', image: './images/chesterfield-basico-4c.jpg' },
    ],
    sizes: [
      { id: '4c', label: '4 Cuerpos 250 × 85 cm ($489.990)', dimensions: '250 × 85 × 78 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Madera nativa seca en cámara espigada y reforzada',
      relleno: 'Sistema de Resortes Pocket + Espuma Super Soft',
      tapiz: 'Respaldo y brazos capitoné; tapiz y color a elección',
      patas: 'Patas torneadas en nogal oscuro',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'juego-living-chesterfield',
    sku: 'MV-JLC-044',
    name: 'Juego de Living Chesterfield',
    category: 'Sofás',
    tag: 'Set Sofá + 2 Poltronas',
    basePrice: 549990,
    shortDesc:
      'Set completo de living ($549.990): sofá Chesterfield 3 cuerpos más 2 poltronas capitoné con brazos de madera.',
    fullDesc:
      'La elegancia del capitoné y la calidez de la madera se unen en un juego de living completo ($549.990): sofá Chesterfield de 3 cuerpos con cojines incluidos acompañado de dos poltronas capitoné a juego.',
    image: './images/juego-living-chesterfield.jpg',
    leadTime: '14 a 18 días hábiles',
    colors: [
      { id: 'beige-miel', name: 'Beige Marfil · Madera Miel', fabric: 'Lino Natural Easy-Clean', hex: '#D8D1C7', image: './images/juego-living-chesterfield.jpg' },
    ],
    sizes: [
      { id: 'set', label: 'Sofá 3C (200×85) + 2 Poltronas ($549.990)', dimensions: 'Sofá 200 × 85 cm + 2 Poltronas', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Madera nativa seca en cámara con refuerzos perimetrales',
      relleno: 'Espuma HR 35 kg/m³ + cojines decorativos incluidos',
      tapiz: 'Lino natural Easy-Clean a elección',
      patas: 'Brazos y patas en madera sólida barnizada',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'pack-sofas-dante',
    sku: 'MV-PSD-045',
    name: 'Pack Sofás Dante',
    category: 'Sofás',
    tag: 'Pack 2 Sillones · Estilo Chesterfield',
    basePrice: 580990,
    shortDesc:
      'Pack de 2 sillones individuales Dante ($580.990) inspirados en el clásico estilo Chesterfield con capitoné integral.',
    fullDesc:
      'Inspirados en el clásico estilo Chesterfield, nuestro Pack de 2 sofás individuales Dante ($580.990) destaca por sus volutas redondeadas, capitoné profundo en respaldo, brazos y cenefa, y patas torneadas en madera oscura.',
    image: './images/pack-sofas-dante.jpg',
    leadTime: '12 a 15 días hábiles',
    colors: [
      { id: 'gris-grafito', name: 'Gris Grafito', fabric: 'Terciopelo Antimanchas', hex: '#4D4F54', image: './images/pack-sofas-dante.jpg' },
    ],
    sizes: [
      { id: 'pack', label: 'Pack 2 Sillones Dante ($580.990)', dimensions: '110 × 85 × 78 cm c/u', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Armazón en madera nativa chilena seca en cámara',
      relleno: 'Espuma HR 35 kg/m³ con capitoné profundo artesanal',
      tapiz: 'Terciopelo antimanchas gris grafito o tono a elección',
      patas: 'Patas torneadas en madera nogal oscuro',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-individual-dante',
    sku: 'MV-SID-046',
    name: 'Sofá Individual Dante',
    category: 'Sofás',
    tag: '1 Cuerpo · Estilo Chesterfield',
    basePrice: 290990,
    shortDesc:
      'Sillón individual Dante de 1 cuerpo ($290.990) con volutas clásicas, capitoné integral y patas torneadas.',
    fullDesc:
      'Inspirado en el clásico estilo Chesterfield en formato de 1 cuerpo (110 × 85 cm · $290.990), con capitoné artesanal en respaldo y brazos curvos y cojín de asiento mullido.',
    image: './images/sofa-individual-dante.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'gris-grafito', name: 'Gris Grafito', fabric: 'Terciopelo Antimanchas', hex: '#4D4F54', image: './images/sofa-individual-dante.jpg' },
    ],
    sizes: [
      { id: '1c', label: '1 Cuerpo 110 × 85 cm ($290.990)', dimensions: '110 × 85 × 78 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Madera nativa seca en cámara reforzada',
      relleno: 'Espuma HR 35 kg/m³ indeformable',
      tapiz: 'Terciopelo antimanchas a elección',
      patas: 'Patas torneadas en nogal oscuro',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-bianca',
    sku: 'MV-BIA-047',
    name: 'Sofá Bianca',
    category: 'Sofás',
    tag: 'Minimalista · Líneas Rectas',
    basePrice: 449990,
    shortDesc:
      'Sofá seccional moderno y minimalista Bianca ($449.990) con líneas rectas, costuras ribeteadas y amplios cojines.',
    fullDesc:
      'Un sofá moderno y minimalista que combina líneas rectas, amplitud y gran confort ($449.990). Destaca por sus cojines de asiento con pestaña, vivos marcados y abundantes cojines de respaldo incluidos.',
    image: './images/sofa-bianca.jpg',
    leadTime: '12 a 15 días hábiles',
    colors: [
      { id: 'blanco-marfil', name: 'Blanco Marfil', fabric: 'Lino Natural Easy-Clean', hex: '#E5DFD7', image: './images/sofa-bianca.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Seccional 240 × 180 cm ($449.990)', dimensions: '240 × 180 × 78 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Pino seco en cámara en escuadra desmontable',
      relleno: 'Espuma HR Super Soft + cojines con fibra siliconada',
      tapiz: 'Lino Easy-Clean lavable y pet-friendly',
      patas: 'Base baja con deslizadores discretos',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-inglaterra-2c',
    sku: 'MV-IN2-048',
    name: 'Sofá Inglaterra 2 Cuerpos',
    category: 'Sofás',
    tag: '2 Cuerpos · A Cotizar',
    basePrice: 0,
    priceOnRequest: true,
    shortDesc:
      'Sofá Inglaterra de 2 cuerpos (150×85 o 160×85 cm) con resortes pocket, espuma Super Soft y costuras verticales.',
    fullDesc:
      'Sofá Inglaterra destaca por sus líneas redondeadas y su diseño acolchado con costuras verticales, aportando elegancia y comodidad a tu hogar. Incluye sistema de resortes pocket y espuma Super Soft en tela y color a elección.',
    image: './images/sofa-inglaterra-2c-azul.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'azul-marino', name: 'Azul Marino', fabric: 'Felpa Antimanchas', hex: '#36517A', image: './images/sofa-inglaterra-2c-azul.jpg' },
      { id: 'camel-tostado', name: 'Camel Tostado', fabric: 'Terciopelo Antimanchas', hex: '#A37049', image: './images/sofa-inglaterra-2c-camel.jpg' },
    ],
    sizes: [
      { id: '150', label: '2 Cuerpos 150 × 85 cm', dimensions: '150 × 85 × 76 cm', priceDelta: 0 },
      { id: '160', label: '2 Cuerpos 160 × 85 cm', dimensions: '160 × 85 × 76 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Madera nativa seca en cámara reforzada',
      relleno: 'Sistema de resortes pocket + espuma Super Soft',
      tapiz: 'Tela y color a elección · fabricación personalizada',
      patas: 'Patas torneadas en madera oscura',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-joshua',
    sku: 'MV-JOS-049',
    name: 'Sofá Joshua',
    category: 'Sofás',
    tag: 'Respaldo Acanalado · Tachas Plata',
    basePrice: 349990,
    shortDesc:
      'Sofá Joshua ($349.990) de elegante respaldo acanalado vertical, brazos curvos con tachas y patas torneadas.',
    fullDesc:
      'El sofá Joshua ($349.990) destaca por su elegante respaldo acanalado vertical, brazos curvos perfilados con tachas plateadas y patas torneadas de madera sólida.',
    image: './images/sofa-joshua.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'gris-perla', name: 'Gris Perla · Tachas Plata', fabric: 'Terciopelo Antimanchas', hex: '#C7CCD2', image: './images/sofa-joshua.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Estándar 200 × 85 cm ($349.990)', dimensions: '200 × 85 × 80 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Madera nativa seca al 8% de humedad',
      relleno: 'Espuma HR 32 kg/m³ + respaldo acanalado acolchado',
      tapiz: 'Terciopelo antimanchas con tachas aplicadas a mano',
      patas: 'Patas torneadas en madera miel',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-seccional-emilia',
    sku: 'MV-EMI-050',
    name: 'Sofá Seccional Emilia',
    category: 'Sofás',
    tag: 'Seccional 250×200 · A Cotizar',
    basePrice: 0,
    priceOnRequest: true,
    shortDesc:
      'Sofá Seccional Emilia (250 × 200 cm) con resortes pocket, espuma Super Soft y detalles capitoneados en asientos.',
    fullDesc:
      'Un diseño contemporáneo que destaca por su amplitud, líneas elegantes y delicados detalles en los asientos. Ideal para disfrutar momentos de descanso y compartir en familia. Sistema de resortes pocket y espuma Super Soft en tapiz y tono a elección.',
    image: './images/sofa-seccional-emilia.jpg',
    leadTime: '14 a 18 días hábiles',
    colors: [
      { id: 'beige-arena', name: 'Beige Arena', fabric: 'Lino Tejido Antimanchas', hex: '#C5B096', image: './images/sofa-seccional-emilia.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Seccional 250 × 200 cm', dimensions: '250 × 200 × 78 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Estructura nativa en escuadra desmontable',
      relleno: 'Sistema de Resortes Pocket + Espuma Super Soft',
      tapiz: 'Tapiz y tonos a elección · fabricación personalizada',
      patas: 'Patas discretas en madera oscura',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-seccional-inglaterra',
    sku: 'MV-SIN-051',
    name: 'Sofá Seccional Inglaterra',
    category: 'Sofás',
    tag: 'Seccional en L · 250×200 cm',
    basePrice: 569990,
    shortDesc:
      'Sofá Seccional Inglaterra ($569.990) con diseño de inspiración clásica, costuras verticales y patas torneadas.',
    fullDesc:
      'Un diseño de inspiración clásica con un toque contemporáneo ($569.990). Su silueta amplia en L con costuras verticales acolchadas, brazos redondeados y patas torneadas viste tu living con carácter y comodidad.',
    image: './images/sofa-seccional-inglaterra.jpg',
    leadTime: '14 a 18 días hábiles',
    colors: [
      { id: 'azul-petroleo', name: 'Azul Petróleo', fabric: 'Felpa Antimanchas', hex: '#3E5B7A', image: './images/sofa-seccional-inglaterra.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Seccional 250 × 200 cm ($569.990)', dimensions: '250 × 200 × 78 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Madera nativa en escuadra con refuerzos metálicos',
      relleno: 'Resortes pocket + espuma Super Soft',
      tapiz: 'Felpa antimanchas a elección',
      patas: 'Patas torneadas en madera negra',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-seccional-isabella',
    sku: 'MV-SIS-052',
    name: 'Sofá Seccional Isabella',
    category: 'Sofás',
    tag: 'Brazos Curvos · Seccional L',
    basePrice: 499990,
    shortDesc:
      'Sofá Seccional Isabella ($499.990) de brazos curvos enrollados, terminaciones con vivo y abundantes cojines.',
    fullDesc:
      'La elegancia de sus brazos curvos y sus delicadas terminaciones ribeteadas convierten al Seccional Isabella ($499.990) en una pieza atemporal y acogedora con cojines decorativos incluidos.',
    image: './images/sofa-seccional-isabella.jpg',
    leadTime: '14 a 18 días hábiles',
    colors: [
      { id: 'lino-beige-arena', name: 'Lino Beige Arena', fabric: 'Lino Tejido Antimanchas', hex: '#C8B4A3', image: './images/sofa-seccional-isabella.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Seccional 240 × 180 cm ($499.990)', dimensions: '240 × 180 × 78 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Armazón sólido en madera seca en cámara',
      relleno: 'Espuma HR 32/35 kg/m³ + cojines de respaldo',
      tapiz: 'Lino tejido Easy-Clean a elección',
      patas: 'Base en madera oscura discreta',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-seccional-lorenzo',
    sku: 'MV-SLO-053',
    name: 'Sofá Seccional Lorenzo',
    category: 'Sofás',
    tag: 'Seccional en U · Repisas Madera',
    basePrice: 1499990,
    shortDesc:
      'Imponente seccional en U Lorenzo ($1.499.990) con doble chaise longue y repisas laterales en madera sólida.',
    fullDesc:
      'Amplitud, elegancia y comodidad en un diseño contemporáneo ($1.499.990). Seccional en U de gran formato con doble chaise longue, zócalo y repisas laterales integradas en madera sólida barnizada.',
    image: './images/sofa-seccional-lorenzo.jpg',
    leadTime: '18 a 22 días hábiles',
    colors: [
      { id: 'azul-acero-madera', name: 'Azul Acero · Detalles Madera', fabric: 'Lino / Felpa + Madera Sólida', hex: '#2D5880', image: './images/sofa-seccional-lorenzo.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Seccional en U 340 × 200 cm ($1.499.990)', dimensions: '340 × 200 × 78 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Estructura modular desmontable con zócalo y bandejas en madera',
      relleno: 'Espuma HR 35 kg/m³ de comfort firme-envolvente',
      tapiz: 'Felpa o lino antimanchas + madera sellada en poliuretano',
      patas: 'Zócalo continuo de madera maciza barnizada',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-seccional-nizza',
    sku: 'MV-SNI-054',
    name: 'Sofá Seccional Nizza',
    category: 'Sofás',
    tag: 'Seccional · Brazos Redondeados',
    basePrice: 570990,
    shortDesc:
      'Sofá Seccional Nizza ($570.990) de amplios brazos redondeados, líneas suaves y espuma Super Soft.',
    fullDesc:
      'Sus amplios brazos redondeados y su diseño de líneas suaves aportan un equilibrio perfecto entre confort y estilo ($570.990). Tapiz y tono a elección en nuestro taller.',
    image: './images/sofa-seccional-nizza.jpg',
    leadTime: '14 a 18 días hábiles',
    colors: [
      { id: 'gris-jaspeado', name: 'Gris Jaspeado', fabric: 'Tela Tejida Jaspeada', hex: '#6F7378', image: './images/sofa-seccional-nizza.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Seccional 250 × 180 cm ($570.990)', dimensions: '250 × 180 × 78 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Madera nativa seca en cámara reforzada',
      relleno: 'Espuma Super Soft de alta recuperación',
      tapiz: 'Tela tejida antimanchas a elección',
      patas: 'Patas torneadas en nogal oscuro',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-seccional-serena',
    sku: 'MV-SSE-055',
    name: 'Sofá Seccional Serena',
    category: 'Sofás',
    tag: 'Compacto · Brazos Redondeados',
    basePrice: 399990,
    shortDesc:
      'Sofá Seccional Serena ($399.990) de líneas suaves, brazos redondeados y abundantes cojines incluidos.',
    fullDesc:
      'Sus líneas suaves, brazos redondeados y abundantes cojines crean un ambiente cálido y acogedor ($399.990). Ideal para livings modernos que buscan amplitud en un formato equilibrado.',
    image: './images/sofa-seccional-serena.jpg',
    leadTime: '12 a 16 días hábiles',
    colors: [
      { id: 'lino-beige-arena', name: 'Lino Beige Arena', fabric: 'Lino Tejido Antimanchas', hex: '#CBB8A9', image: './images/sofa-seccional-serena.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Seccional 230 × 170 cm ($399.990)', dimensions: '230 × 170 × 78 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Armazón en pino seco en cámara en escuadra',
      relleno: 'Espuma HR 32 kg/m³ + cojines siliconados',
      tapiz: 'Lino tejido Easy-Clean a elección',
      patas: 'Patas bajas en madera oscura',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-seccional-vittoria',
    sku: 'MV-SVI-056',
    name: 'Sofá Seccional Vittoria',
    category: 'Sofás',
    tag: 'Capitoné Integral · 280×210',
    basePrice: 1299990,
    shortDesc:
      'Majestuoso seccional Vittoria ($1.299.990) con capitoné profundo en asiento y respaldo y cojines incluidos.',
    fullDesc:
      'Una pieza de inspiración clásica con un sello contemporáneo ($1.299.990). Destaca por su imponente capitoné profundo en todo el asiento, respaldo envolvente y generosa escala familiar.',
    image: './images/sofa-seccional-vittoria.jpg',
    leadTime: '16 a 20 días hábiles',
    colors: [
      { id: 'marfil-crema', name: 'Marfil Crema', fabric: 'Terciopelo Antimanchas', hex: '#DFD4C4', image: './images/sofa-seccional-vittoria.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Seccional 280 × 210 cm ($1.299.990)', dimensions: '280 × 210 × 78 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Estructura nativa reforzada desmontable en módulos',
      relleno: 'Espuma HR 35 kg/m³ + capitoné artesanal abotonado',
      tapiz: 'Terciopelo antimanchas marfil o tono a elección',
      patas: 'Base baja en madera oscura',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-valentino',
    sku: 'MV-VAL-057',
    name: 'Sofá Valentino',
    category: 'Sofás',
    tag: 'Modular Contemporáneo · 260×100',
    basePrice: 899990,
    shortDesc:
      'Sofá modular Valentino ($899.990) de asiento profundo, líneas rectas contemporáneas y terciopelo azul rey.',
    fullDesc:
      'Un sofá con estilo contemporáneo que destaca por sus líneas rectas, asiento extra profundo tipo lounge y cojines mullidos a tono ($899.990). Configurado en dos módulos unidos.',
    image: './images/sofa-valentino.jpg',
    leadTime: '14 a 18 días hábiles',
    colors: [
      { id: 'azul-rey', name: 'Azul Rey', fabric: 'Terciopelo Alemán', hex: '#0F2E85', image: './images/sofa-valentino.jpg' },
    ],
    sizes: [
      { id: 'std', label: 'Modular 260 × 100 cm ($899.990)', dimensions: '260 × 100 × 76 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Dos módulos en madera nativa seca con anclajes ocultos',
      relleno: 'Espuma HR 35 kg/m³ efecto lounge + cojines incluidos',
      tapiz: 'Terciopelo antimanchas azul rey o color a elección',
      patas: 'Patas bloque bajas en madera negra',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
];
