import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="theme-dark flex min-h-svh flex-col justify-between">
      <div className="wrap label flex justify-between pt-8">
        <Link href="/" className="link-u">
          Sahil Kumar
        </Link>
        <span className="muted">Error 404</span>
      </div>
      <div className="wrap">
        <p className="label accent">(404)</p>
        <h1 className="display mt-4 text-[clamp(4rem,14vw,14rem)] leading-[0.84]">
          Page not
          <br />
          <span className="text-volt">found.</span>
        </h1>
        <p className="muted mt-6 max-w-[40ch] text-lg">This chapter isn&rsquo;t in the story. The rest of it is one click away.</p>
      </div>
      <div className="wrap pb-10">
        <Link href="/" className="press group inline-flex items-center gap-3 rounded-full bg-bone py-1.5 pr-1.5 pl-6 text-[15px] font-medium text-ink">
          Back to the portfolio
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-volt transition-transform duration-500 group-hover:-rotate-45">→</span>
        </Link>
      </div>
    </main>
  );
}
