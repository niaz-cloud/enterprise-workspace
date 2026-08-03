import { Montserrat, Be_Vietnam_Pro, Urbanist } from "next/font/google";

export const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-midvoy-nav",
});

export const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-midvoy-cta",
});

export const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["600", "700", "900"],
  variable: "--font-midvoy-button",
});
