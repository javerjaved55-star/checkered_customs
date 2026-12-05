import { Anton, Bebas_Neue, Oswald, Permanent_Marker } from "next/font/google";

// Fonts offered for text in the design studio.
const anton = Anton({ weight: "400", subsets: ["latin"] });
const oswald = Oswald({ weight: "600", subsets: ["latin"] });
const bebas = Bebas_Neue({ weight: "400", subsets: ["latin"] });
const marker = Permanent_Marker({ weight: "400", subsets: ["latin"] });

export const studioFonts = [
  { label: "Oswald", family: oswald.style.fontFamily },
  { label: "Anton", family: anton.style.fontFamily },
  { label: "Bebas", family: bebas.style.fontFamily },
  { label: "Marker", family: marker.style.fontFamily },
];
