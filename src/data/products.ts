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
  compareAtPrice?: number;
  photoPending?: boolean;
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
    basePrice: 395990,
    shortDesc:
      'Chesterfield clásico de 200 × 85 cm con resortes, espuma de alta densidad, doble fila de capitoné o versión con botones en asiento.',
    fullDesc:
      'Nuestro emblemático Chester Premium de 200 × 85 cm con resortes y espuma de alta densidad en felpa, tela lino impermeable o cuerina P.U. a elección. Disponible en versión clásica ($395.990), con capitoné completo en el asiento ($449.990), Premium base madera ($480.000) o Extendido 230 × 88 cm ($539.990).',
    image: './images/chester-premium.jpg',
    leadTime: '12 a 15 días hábiles',
    colors: [
      { id: 'conac', name: 'Cuero Coñac', fabric: 'Cuero Ecológico P.U. / Tapiz a elección', hex: '#6E3A24' },
      { id: 'tabaco', name: 'Tabaco Oscuro', fabric: 'Felpa / Lino Impermeable', hex: '#43281C' },
      { id: 'negro', name: 'Ónix Clásico', fabric: 'Cuero Ecológico P.U.', hex: '#222120' },
    ],
    sizes: [
      { id: 'std', label: 'Estándar 200 × 85 cm · Resortes ($395.990)', dimensions: '200 × 85 × 78 cm', priceDelta: 0 },
      { id: 'cap-asiento', label: 'Capitoné en Asiento 200 × 85 cm ($449.990)', dimensions: '200 × 85 × 78 cm', priceDelta: 54000 },
      { id: 'madera-prem', label: 'Modelo Premium Base Madera 200 × 85 cm ($480.000)', dimensions: '200 × 85 × 78 cm', priceDelta: 84010 },
      { id: 'xl', label: 'Extendido 230 × 88 cm ($539.990)', dimensions: '230 × 88 × 78 cm', priceDelta: 144000 },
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
    tag: '200×200 y 250×200',
    basePrice: 490000,
    shortDesc:
      'Seccional en L estilo Chesterfield en medidas 200 × 200 o 250 × 200 cm con espuma de alta densidad o resortes.',
    fullDesc:
      'El equilibrio perfecto entre amplitud, diseño clásico y máximo confort familiar. Elige entre formato 200 × 200 cm en espuma ($490.000) o con resortes ($550.000), y 250 × 200 cm en espuma ($590.000) o con resortes ($650.000) en felpa, lino impermeable o cuerina.',
    image: './images/chester-seccional.jpg',
    leadTime: '14 a 18 días hábiles',
    colors: [
      { id: 'camel', name: 'Camel Tostado', fabric: 'Terciopelo Antimanchas', hex: '#9E7551' },
      { id: 'marfil', name: 'Marfil Crema', fabric: 'Lino Impermeable', hex: '#DFD8CC' },
      { id: 'grafito', name: 'Gris Grafito', fabric: 'Felpa / Cuerina a elección', hex: '#43464B' },
    ],
    sizes: [
      { id: '200-esp', label: '200 × 200 cm · Espuma ($490.000)', dimensions: '200 × 200 × 78 cm', priceDelta: 0 },
      { id: '200-res', label: '200 × 200 cm · Con Resortes ($550.000)', dimensions: '200 × 200 × 78 cm', priceDelta: 60000 },
      { id: '250-esp', label: '250 × 200 cm · Espuma ($590.000)', dimensions: '250 × 200 × 78 cm', priceDelta: 100000 },
      { id: '250-res', label: '250 × 200 cm · Con Resortes ($650.000)', dimensions: '250 × 200 × 78 cm', priceDelta: 160000 },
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
    basePrice: 329990,
    compareAtPrice: 389990,
    shortDesc:
      'Chesterfield básico / tradicional de 200 × 85 cm en lino natural easy-clean con tapiz y tonos a elección.',
    fullDesc:
      'Luminoso, cálido y atemporal en 200 × 85 cm. Disponible en versión Básico densidad 21 ($329.990, antes $389.990) o versión Tradicional HR-32 ($389.990) con patas torneadas en madera natural.',
    image: './images/chester-tradicional.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'marfil', name: 'Marfil Arena', fabric: 'Lino Natural Easy-Clean', hex: '#D9D2C5' },
      { id: 'beige', name: 'Avellana Suave', fabric: 'Lino Natural Easy-Clean', hex: '#B4A592' },
      { id: 'perla', name: 'Gris Perla', fabric: 'Lino Natural Easy-Clean', hex: '#BDBFC2' },
    ],
    sizes: [
      { id: 'std', label: 'Básico 200 × 85 cm · Densidad 21 ($329.990)', dimensions: '200 × 85 × 78 cm', priceDelta: 0 },
      { id: 'hr32', label: 'Tradicional 200 × 85 cm · HR-32 ($389.990)', dimensions: '200 × 85 × 78 cm', priceDelta: 60000 },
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
    tag: '3 Cuerpos 210×85 · Super Soft',
    basePrice: 395990,
    compareAtPrice: 449990,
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
    name: 'Sofá Alonso',
    category: 'Sofás',
    tag: 'Capitoné 360° · A Medida',
    basePrice: 439990,
    shortDesc:
      'Sofá Chesterfield Alonso de 200 × 85 cm (pedible a la medida) en felpa, tela lino impermeable o cuerina.',
    fullDesc:
      'El Sofá Chesterfield Alonso de 200 × 85 cm se puede pedir a la medida con tapiz a elección en felpa, tela lino impermeable o cuerina, respaldo curvo capitoné, laterales capitoné y 3 cojines de asiento.',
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
    name: 'Sofá Chesterfield Anaís',
    category: 'Sofás',
    tag: 'Premium con Resortes',
    basePrice: 459499,
    compareAtPrice: 489990,
    shortDesc:
      'Sofá Chesterfield Anaís premium con resortes en medidas 200 × 85 cm y tapiz a elección.',
    fullDesc:
      'Líneas arquitectónicas tipo Tuxedo en versión Premium con resortes. El Sofá Chesterfield Anaís (200 × 85 cm) destaca por su asiento continuo de alto confort, capitoné interior y en caras exteriores, y tapiz a elección.',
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
    name: 'Sofá Adonay / Adonai',
    category: 'Sofás',
    tag: 'Super Soft · Patas Madera',
    basePrice: 349990,
    shortDesc:
      'Elegante Sofá Adonay / Adonai de 200 × 85 cm con densidad super soft, patas de madera y tapiz y tono a elección.',
    fullDesc:
      'Suavidad orgánica y diseño escultórico en 200 × 85 cm. Disponible en versión Premium Super Soft ($349.990) y Modelo Adonai cojines alta densidad súper suave ($450.000), con patas de madera y tapiz y tono a elección.',
    image: './images/sofa-adonay.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'perla', name: 'Gris Perla Bouclé', fabric: 'Bouclé Europeo / Tapiz a elección', hex: '#C7C8C9' },
      { id: 'marfil', name: 'Marfil Cálido', fabric: 'Bouclé Europeo', hex: '#EAE4D8' },
      { id: 'topo', name: 'Gris Topo', fabric: 'Felpa / Lino a elección', hex: '#8F8A82' },
    ],
    sizes: [
      { id: 'std', label: 'Estándar 200 × 85 cm · Super Soft ($349.990)', dimensions: '200 × 85 × 76 cm', priceDelta: 0 },
      { id: 'adonai-prem', label: 'Modelo Adonai Alta Densidad 200 × 85 cm ($450.000)', dimensions: '200 × 85 × 76 cm', priceDelta: 100010 },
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
    tag: '170×85 y 200×85 · Resortes',
    basePrice: 349990,
    compareAtPrice: 389990,
    shortDesc:
      'Elegante y ultra cómodo Sofá Inglaterra en 170 × 85 cm ($349.990) o 200 × 85 cm con resortes y espuma súper soft.',
    fullDesc:
      'Diseño contemporáneo de patas de madera con resortes y espuma súper soft. Disponible en formato 170 × 85 cm ($349.990, antes $389.990), 200 × 85 cm Premium densidad súper soft ($449.990) y 200 × 85 cm con resortes ($460.000). Tapiz y tono a elección.',
    image: './images/sofa-inglaterra.jpg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'acero', name: 'Gris Acero', fabric: 'Felpa Antimanchas', hex: '#767E87' },
      { id: 'carbon', name: 'Carbón Mate', fabric: 'Felpa Antimanchas', hex: '#3A3D42' },
      { id: 'arena', name: 'Beige Lino', fabric: 'Lino Belga', hex: '#CFC5B3' },
    ],
    sizes: [
      { id: '170', label: '170 × 85 cm · Resortes y Super Soft ($349.990)', dimensions: '170 × 85 × 76 cm', priceDelta: 0 },
      { id: 'std', label: '200 × 85 cm · Premium Super Soft ($449.990)', dimensions: '200 × 85 × 76 cm', priceDelta: 100000 },
      { id: '200-res', label: '200 × 85 cm · Con Resortes ($460.000)', dimensions: '200 × 85 × 76 cm', priceDelta: 110010 },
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
    basePrice: 790000,
    shortDesc:
      'Hermoso comedor Gaviota con diseño elegante en 6 sillas ($790.000) u 8 sillas ($890.000 Pino / $1.399.990 Castaño).',
    fullDesc:
      'Hermoso juego de comedor con diseño novedoso y elegante de base cruzada en X. Color del tapiz y tono de madera a elección en versiones de 6 sillas ($790.000), 8 sillas en Pino ($890.000) y 8 sillas en Madera Castaño ($1.399.990).',
    image: './images/comedor-gaviota.jpg',
    leadTime: '15 a 20 días hábiles',
    colors: [
      { id: 'champana', name: 'Terciopelo Champaña', fabric: 'Terciopelo Antimanchas', hex: '#CFCBC4' },
      { id: 'arena', name: 'Beige Visón', fabric: 'Lino Belga', hex: '#B9AE9C' },
      { id: 'grafito', name: 'Gris Grafito', fabric: 'Terciopelo Antimanchas', hex: '#4B4E53' },
    ],
    sizes: [
      {
        id: '6s',
        label: '6 Sillas · Madera Pino ($790.000)',
        dimensions: '160 × 100 × 77 cm · 6 sillas',
        priceDelta: 0,
      },
      {
        id: 'pino',
        label: '8 Sillas · Madera Pino ($890.000)',
        dimensions: '200 × 100 × 77 cm · 8 sillas',
        priceDelta: 100000,
      },
      {
        id: 'castano',
        label: '8 Sillas · Madera Castaño ($1.399.990)',
        dimensions: '200 × 100 × 77 cm · 8 sillas',
        priceDelta: 609990,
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
    tag: '2 Plazas · A Medida',
    basePrice: 120990,
    shortDesc:
      'Respaldo de cama 2 plazas ($120.990) en ecocuero o tapiz a elección. Puedes pedirlo en la medida que quieras.',
    fullDesc:
      'Clásico respaldo de cama 2 plazas ($120.990) con capitoné artesanal, marco perimetral ingleteado y tachas metálicas aplicadas en todo el contorno. También disponible a la medida que necesites y en tamaño King.',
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
      { id: 'marfil', name: 'Lino Marfil', fabric: 'Lino Natural Easy-Clean', hex: '#DDD4C5' },
      { id: 'rosa', name: 'Rosa Palo', fabric: 'Terciopelo Antimanchas', hex: '#CBB1B0' },
      { id: 'perla', name: 'Gris Perla', fabric: 'Terciopelo Antimanchas', hex: '#B9BCBF' },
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
  {
    id: 'sofa-lucas',
    sku: 'MV-LUC-019',
    name: 'Sofá Lucas',
    category: 'Sofás',
    tag: 'Super Soft · Densidad Alta',
    basePrice: 339990,
    compareAtPrice: 389990,
    photoPending: true,
    shortDesc:
      'Sofá Lucas de 200 × 85 cm ($339.990, antes $389.990) con densidad super soft y alta densidad. Tapiz a elección.',
    fullDesc:
      'Sofá Lucas confeccionado a mano en taller propio (200 × 85 cm) con combinación de espuma densidad alta y cubierta super soft. Puedes elegir tela, color y patas a tono.',
    image: './images/foto-pendiente.svg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'gris', name: 'Gris Acero', fabric: 'Felpa / Lino a elección', hex: '#6F7680' },
      { id: 'arena', name: 'Lino Arena', fabric: 'Lino Impermeable', hex: '#CFC3B2' },
      { id: 'marino', name: 'Azul Marino', fabric: 'Terciopelo Antimanchas', hex: '#1F2F4C' },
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
    basePrice: 349990,
    compareAtPrice: 389990,
    photoPending: true,
    shortDesc:
      'Sofá Emilio de líneas cuadradas (200 × 85 cm · $349.990, antes $389.990) en densidad 24 y tapiz a elección.',
    fullDesc:
      'Sofá Emilio de corte cuadrado moderno en medidas 200 × 85 cm ($349.990, antes $389.990), espuma densidad 24 de comfort firme y tapiz a elección.',
    image: './images/foto-pendiente.svg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'camel', name: 'Camel', fabric: 'Felpa / Lino a elección', hex: '#9E7551' },
      { id: 'grafito', name: 'Gris Grafito', fabric: 'Lino Impermeable', hex: '#43464B' },
      { id: 'beige', name: 'Beige Arena', fabric: 'Felpa Antimanchas', hex: '#CFC5B4' },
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
    photoPending: true,
    shortDesc:
      'Sofá Nube de diseño envolvente extra mullido ($790.990) con tapiz y tono a elección a pedido.',
    fullDesc:
      'Sofá Nube ($790.990) de silueta blanda y profunda tipo lounge, tapizado a mano en bouclé, lino impermeable o terciopelo según tu espacio.',
    image: './images/foto-pendiente.svg',
    leadTime: '12 a 16 días hábiles',
    colors: [
      { id: 'marfil', name: 'Marfil Nube', fabric: 'Bouclé Europeo / Lino', hex: '#EAE4D8' },
      { id: 'arena', name: 'Arena Suave', fabric: 'Bouclé Europeo', hex: '#CFC3B2' },
      { id: 'piedra', name: 'Gris Piedra', fabric: 'Lino Belga Antimanchas', hex: '#8F8E8A' },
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
    photoPending: true,
    shortDesc:
      'Elegante Sofá Modelo Milán (190 × 85 cm · $390.000) con resortes, zócalo de madera y finos detalles de tachas.',
    fullDesc:
      'Sofá Modelo Milán de 190 × 85 cm ($390.000) con cojines de resortes y espuma de alta densidad, base con patas y zócalo de madera decorado con finas tachas. Tapiz y tonos a elección.',
    image: './images/foto-pendiente.svg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'marfil', name: 'Marfil Clásico', fabric: 'Lino / Felpa a elección', hex: '#DFD8CC' },
      { id: 'chocolate', name: 'Café Chocolate', fabric: 'Felpa Antimanchas', hex: '#4E3426' },
      { id: 'grafito', name: 'Gris Marengo', fabric: 'Lino Impermeable', hex: '#4A4D52' },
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
    id: 'sofa-cama-l',
    sku: 'MV-SCL-023',
    name: 'Sofá Cama en L',
    category: 'Sofás',
    tag: 'Doble Función · Con Pocket',
    basePrice: 489990,
    compareAtPrice: 689990,
    photoPending: true,
    shortDesc:
      'Sofá Cama en L ($489.990, antes $689.990) con asiento de resortes pocket y tapiz a elección.',
    fullDesc:
      'Práctico y amplio Sofá Cama en L ($489.990, antes $689.990) con relleno de resortes pocket para descanso diario o visitas. Elige el color y textura de tapiz.',
    image: './images/foto-pendiente.svg',
    leadTime: '14 a 18 días hábiles',
    colors: [
      { id: 'grafito', name: 'Gris Grafito', fabric: 'Felpa / Lino Impermeable', hex: '#43464B' },
      { id: 'arena', name: 'Beige Arena', fabric: 'Lino Impermeable', hex: '#CFC3B2' },
      { id: 'marino', name: 'Azul Marino', fabric: 'Felpa Antimanchas', hex: '#1F2F4C' },
    ],
    sizes: [
      { id: 'std', label: 'Formato en L 240 × 160 cm', dimensions: '240 × 160 × 82 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Madera nativa reforzada con mecanismo extensible de sofá cama',
      relleno: 'Respaldo confortable + asiento con resortes pocket encapsulados',
      tapiz: 'Color de tapiz a elección en felpa, lino o cuerina',
      patas: 'Patas y herrajes metálicos de alto soporte',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-cama',
    sku: 'MV-SCA-024',
    name: 'Sofá Cama',
    category: 'Sofás',
    tag: '3 Posiciones · Con Pocket',
    basePrice: 349990,
    compareAtPrice: 449990,
    photoPending: true,
    shortDesc:
      'Sofá Cama de 3 posiciones ($349.990, antes $449.990) con mecanismo de fierro y asiento relleno con pocket.',
    fullDesc:
      'Sofá Cama versátil ($349.990, antes $449.990) equipado con mecanismo metálico reforzado de 3 posiciones reclinables y asiento con resortes pocket. Color de tapiz a elección.',
    image: './images/foto-pendiente.svg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'marengo', name: 'Gris Marengo', fabric: 'Lino Impermeable / Felpa', hex: '#4A4E54' },
      { id: 'petroleo', name: 'Azul Petróleo', fabric: 'Felpa Antimanchas', hex: '#234254' },
      { id: 'camel', name: 'Camel', fabric: 'Lino Belga', hex: '#9E7551' },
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
    id: 'chesterfield-cheslon',
    sku: 'MV-CHL-025',
    name: 'Chesterfield Chaise Longue',
    category: 'Sofás',
    tag: 'Cheslón 180×85 cm',
    basePrice: 399990,
    compareAtPrice: 449990,
    photoPending: true,
    shortDesc:
      'Sofá Chesterfield Cheslón de estilo (180 × 85 cm · $399.990, antes $449.990) para decorar tu salón. Tapiz a elección.',
    fullDesc:
      'Sofá Chesterfield Cheslón de 180 × 85 cm ($399.990, antes $449.990), pieza de estilo clásico con respaldo envolvente capitoné ideal para salas, livings o dormitorios principales.',
    image: './images/foto-pendiente.svg',
    leadTime: '12 a 15 días hábiles',
    colors: [
      { id: 'esmeralda', name: 'Verde Esmeralda', fabric: 'Terciopelo Alemán', hex: '#1B5E4A' },
      { id: 'marfil', name: 'Lino Marfil', fabric: 'Lino Impermeable', hex: '#DFD8CC' },
      { id: 'conac', name: 'Cuero Coñac', fabric: 'Cuero Ecológico P.U.', hex: '#6E3A24' },
    ],
    sizes: [
      { id: 'std', label: 'Estándar 180 × 85 cm', dimensions: '180 × 85 × 80 cm', priceDelta: 0 },
    ],
    specs: {
      estructura: 'Madera nativa chilena seca en cámara y espigada',
      relleno: 'Espuma HR de alta densidad con capitoné artesanal',
      tapiz: 'Tapiz y color a elección',
      patas: 'Patas torneadas clásicas en nogal',
      garantia: '5 años en estructura · 2 años en tapicería',
    },
  },
  {
    id: 'sofa-nizza',
    sku: 'MV-NIZ-026',
    name: 'Sofá Nizza',
    category: 'Sofás',
    tag: 'Densidad Super Soft · 200×85',
    basePrice: 429990,
    compareAtPrice: 449990,
    photoPending: true,
    shortDesc:
      'Sofá Nizza de 200 × 85 cm ($429.990, antes $449.990) con densidad super soft y color de tapiz a elección.',
    fullDesc:
      'Sofá Nizza de 200 × 85 cm ($429.990, antes $449.990), modelo insignia del taller con acolchado densidad super soft y elección libre de tapiz y color.',
    image: './images/foto-pendiente.svg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'arena', name: 'Arena Neutro', fabric: 'Lino Belga / Felpa', hex: '#CFC5B4' },
      { id: 'azul-rey', name: 'Azul Rey', fabric: 'Terciopelo Antimanchas', hex: '#163675' },
      { id: 'grafito', name: 'Gris Grafito', fabric: 'Felpa Pet-Friendly', hex: '#43464B' },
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
    name: 'Poltronas Capitoné',
    category: 'Sofás',
    tag: '1 Cuerpo · Tapiz y Barniz a Elección',
    basePrice: 349990,
    photoPending: true,
    shortDesc:
      'Poltronas Capitoné ($349.990) tapizadas en tela felpa, lino impermeable o cuerina con barniz de madera a elección.',
    fullDesc:
      'Poltrona individual Capitoné ($349.990) con trabajo artesanal de botones profundos y volutas clásicas. Puedes elegir color de tapiz (felpa, lino impermeable o cuerina) y tono de barniz.',
    image: './images/foto-pendiente.svg',
    leadTime: '10 a 14 días hábiles',
    colors: [
      { id: 'marfil', name: 'Lino Marfil', fabric: 'Tela Lino Impermeable', hex: '#DFD8CC' },
      { id: 'petroleo', name: 'Azul Petróleo', fabric: 'Tela Felpa', hex: '#234254' },
      { id: 'conac', name: 'Coñac', fabric: 'Cuerina / Cuero Ecológico', hex: '#6E3A24' },
    ],
    sizes: [
      { id: 'std', label: 'Poltrona 1 Cuerpo (90 × 85 cm)', dimensions: '90 × 85 × 78 cm', priceDelta: 0 },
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
    basePrice: 850000,
    photoPending: true,
    shortDesc:
      'Comedor clásico con patas torneadas trabajadas y cubierta de madera sólida: 6 sillas ($850.000) u 8 sillas ($950.000).',
    fullDesc:
      'Clásico y sofisticado Comedor Modelo Pata Torneada con patas torneadas trabajadas y calidez en su cubierta de madera. Elige tapiz de sillería y tono de madera en versión de 6 sillas ($850.000) u 8 sillas ($950.000).',
    image: './images/foto-pendiente.svg',
    leadTime: '15 a 20 días hábiles',
    colors: [
      { id: 'natural', name: 'Pino Miel + Lino Arena', fabric: 'Lino Antimanchas', hex: '#CE9E68' },
      { id: 'castano', name: 'Castaño + Champaña', fabric: 'Terciopelo Antimanchas', hex: '#7A4324' },
      { id: 'grafito', name: 'Nogal + Gris Grafito', fabric: 'Felpa Antimanchas', hex: '#4B4E53' },
    ],
    sizes: [
      { id: '6s', label: '6 Sillas · Madera y Tapiz a elección ($850.000)', dimensions: '160 × 100 × 77 cm · 6 sillas', priceDelta: 0 },
      { id: '8s', label: '8 Sillas · Madera y Tapiz a elección ($950.000)', dimensions: '200 × 100 × 77 cm · 8 sillas', priceDelta: 100000 },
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
    photoPending: true,
    shortDesc:
      'Imponente respaldo con capitoné tradicional y marco liso: 2 plazas ($150.000), King ($160.000) o Super King ($170.000).',
    fullDesc:
      'Imponente. Su diseño con capitoné tradicional y marco liso enmarca tu cama de forma majestuosa, siendo el protagonista absoluto de tu dormitorio. Tapiz y tonos a elección.',
    image: './images/foto-pendiente.svg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'marfil', name: 'Marfil Royal', fabric: 'Terciopelo / Lino a elección', hex: '#DDD4C5' },
      { id: 'champana', name: 'Champaña', fabric: 'Terciopelo Antimanchas', hex: '#CFCBC4' },
      { id: 'grafito', name: 'Gris Grafito', fabric: 'Felpa Antimanchas', hex: '#43464B' },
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
    photoPending: true,
    shortDesc:
      'Vanguardista respaldo geométrico acolchado: 2 plazas ($180.000), King ($190.000) o Super King ($200.000).',
    fullDesc:
      'Vanguardista. Su original diseño geométrico acolchado convierte tu cama en el centro de todas las miradas, brindando modernidad y descanso inigualable. Tapiz y tonos a elección.',
    image: './images/foto-pendiente.svg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'arena', name: 'Lino Arena', fabric: 'Lino Belga / Terciopelo', hex: '#CFC3B2' },
      { id: 'marfil', name: 'Marfil', fabric: 'Lino Impermeable', hex: '#EAE4D8' },
      { id: 'acero', name: 'Gris Acero', fabric: 'Felpa Antimanchas', hex: '#6F7680' },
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
    photoPending: true,
    shortDesc:
      'Hermoso respaldo de curvas suaves y elegantes: 2 plazas ($160.000), King ($170.000) o Super King ($180.000).',
    fullDesc:
      'Hermoso. Su diseño elegante y curvas suaves les dará un toque romántico y sofisticado a tu dormitorio. Tapiz y tonos a elección.',
    image: './images/foto-pendiente.svg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'rosa', name: 'Rosa Palo', fabric: 'Terciopelo Antimanchas', hex: '#CBB1B0' },
      { id: 'marfil', name: 'Marfil Suave', fabric: 'Lino Easy-Clean', hex: '#DFD8CC' },
      { id: 'perla', name: 'Gris Perla', fabric: 'Terciopelo Mate', hex: '#B9BCBF' },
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
      { id: 'champana', name: 'Champaña', fabric: 'Terciopelo / Lino a elección', hex: '#CFCBC4' },
      { id: 'negro', name: 'Ónix con Tachas', fabric: 'Cuerina / Felpa', hex: '#1F2022' },
      { id: 'beige', name: 'Beige Arena', fabric: 'Lino Natural', hex: '#D4C8B8' },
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
    photoPending: true,
    shortDesc:
      'Respaldo moderno de cojines diagonales asimétricos: 2 plazas ($170.000), King ($180.000) o Super King ($190.000).',
    fullDesc:
      'Elegante respaldo moderno. Su diseño de cojines diagonales asimétricos le dará un toque vanguardista y distintivo a tu habitación. Tapiz y tonos a elección.',
    image: './images/foto-pendiente.svg',
    leadTime: '7 a 10 días hábiles',
    colors: [
      { id: 'arena', name: 'Lino Arena', fabric: 'Lino Belga Antimanchas', hex: '#CFC3B2' },
      { id: 'grafito', name: 'Gris Grafito', fabric: 'Felpa Mate', hex: '#43464B' },
      { id: 'marfil', name: 'Marfil Claro', fabric: 'Lino Easy-Clean', hex: '#E5DEC9' },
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
      { id: 'crudo', name: 'Tono Crudo', fabric: 'Lino Natural Easy-Clean', hex: '#EAE2D2' },
      { id: 'arena', name: 'Arena Tostada', fabric: 'Lino Belga', hex: '#CFC3B2' },
      { id: 'perla', name: 'Gris Perla', fabric: 'Felpa Mate', hex: '#B9BCBF' },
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
];
