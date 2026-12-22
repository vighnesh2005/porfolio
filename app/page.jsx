import Loader from "@/components/Loader";
import Navbar from "@/components/Navbar";
import Scroller from "@/components/Scroller";
import Hero from "@/sections/hero";
import Education from "@/sections/education";
import Skills from "@/sections/Skills";
import Internship from "@/sections/internship";
import Research from "@/sections/research";
import Projects from "@/sections/projects";
import Contact from "@/sections/contact";

export default function Home() {
  return (
    <>
      <Loader />
      <Navbar />
      <main>
        <Hero />
        <Education />
        <Skills />
        <Internship />
        <Research />
        <Projects />
        <Contact />
      </main>
      <Scroller />
    </>
  );
}
