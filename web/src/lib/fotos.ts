/** Fotos propias de Sabor Rural. Se muestran completas (sin recorte) respetando su proporción. */
export interface Foto { src: string; alt: string; w: number; h: number }
const f = (n: string, alt: string, w: number, h: number, dir = "g"): Foto => ({ src: `/img/${dir}/${n}.jpg`, alt, w, h });
const nav = (n: string, alt: string): Foto => ({ src: `/img/${n}.jpg`, alt, w: 720, h: 960 });

export const TORTAS: Foto[] = [
  f("torta-cafe-lazo", "Torta de chocolate con lazo de satín", 960, 1280),
  f("torta-roja-perlas", "Torta roja con perlas doradas", 960, 1280),
  f("torta-mariposas-rosa", "Torta rosada con mariposas", 960, 1280),
  f("torta-bluey", "Torta celeste temática Bluey con macarons", 1050, 1400),
  f("torta-nuez-caramelizada", "Torta de manjar con nueces caramelizadas", 960, 1280),
  nav("sr-nav-02", "Torta rosada con esferas doradas"),
  f("torta-corazon-burdeos", "Torta en forma de corazón burdeos", 960, 1280),
  f("torta-novios", "Torta de matrimonio con novios", 960, 1280),
  f("torta-frambuesa-manjar", "Torta de frambuesa con manjar", 960, 1280),
  f("torta-amarilla-dorada", "Torta amarilla con esferas doradas", 1050, 1400),
  f("torta-rosetas", "Torta de rosetas rosa, celeste y lila", 787, 1400),
  f("torta-oreo", "Torta de chocolate con Oreo", 960, 1280),
  f("torta-corazon-rosas", "Torta corazón de chocolate con rosas", 1100, 1100),
  f("torta-azul-amarilla", "Torta blanca con merengues azules y amarillos", 1050, 1400),
  f("torta-almendras", "Torta de almendras con manjar y crema pastelera", 960, 1280),
  nav("sr-nav-04", "Torta con frambuesas y manjar"),
  f("torta-chocolate-manjar", "Torta de chocolate con manjar", 960, 1280),
];
export const CAFE: Foto[] = [
  f("cafe-espresso", "Espresso cayendo en la taza", 1000, 1000),
  f("brownie-cafe", "Brownie con helado y café", 960, 1280),
  f("cafe-tamper", "Barista prensando el café molido", 1000, 1000),
];
export const COOKIES: Foto[] = [
  f("cookie-pistacho-b", "Cookie de pistacho y chocolate", 960, 1280),
  f("cookie-smores", "Cookie s'mores con marshmallow", 960, 1280),
  f("cookie-oreo", "Cookie con Oreo y chocolate blanco", 960, 1280),
  f("cookie-limon-amapola", "Cookie de limón y semillas de amapola", 960, 1280),
];
export const TARTAS: Foto[] = [
  f("vitrina-tartas", "Vitrina con tartas de frutos rojos y limón", 1100, 825),
  f("tarta-pistacho-chocolate", "Tarta de pistacho y chocolate", 960, 1280),
];
