import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Journey from "@/components/sections/Journey";
import NextChapter from "@/components/sections/NextChapter";
import Statement from "@/components/sections/Statement";
import Work from "@/components/sections/Work";
import Process from "@/components/sections/Process";
import Expertise from "@/components/sections/Expertise";
import Experience from "@/components/sections/Experience";
import OpenSource from "@/components/sections/OpenSource";
import Education from "@/components/sections/Education";
import Contact from "@/components/sections/Contact";
import { getGithubData } from "@/lib/github";

/** GitHub figures are fetched on the server and refreshed at most once an hour. */
export const revalidate = 3600;

export default async function HomePage() {
  const github = await getGithubData();

  return (
    <>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Work />
        <About />
        <Journey />
        <NextChapter />
        <Statement />
        <Process />
        <Experience />
        <Expertise />
        <OpenSource data={github} />
        <Education />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
