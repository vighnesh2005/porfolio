import { Newsreader, Unbounded, Reenie_Beanie, Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";

const display = Sofia_Sans_Extra_Condensed({
  weight: ["700", "800", "900"],
  subsets: ["latin"],
  variable: "--font-display",
});

const text = Sofia_Sans({
  subsets: ["latin"],
  variable: "--font-text",
});

// The hero lettering keeps its own face.
const hero = Unbounded({
  weight: "800",
  subsets: ["latin"],
  variable: "--font-hero",
});

// Print serif and pen for the paper sheets in the project folder.
const print = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-print",
});

const pen = Reenie_Beanie({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pen",
});

export const metadata = {
  title: "Vighnesh Prasad | Software Engineer",
  description:
    "Computer science undergraduate at IIITDM Kurnool building fast backends, AI retrieval systems and graph neural networks for drug discovery.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${print.variable} ${pen.variable} ${hero.variable}`}>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
