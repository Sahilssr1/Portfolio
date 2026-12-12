import Image from "next/image";
import { ART_PIECES } from "@/lib/art";
import ArtCanvas from "./ArtCanvas";

/** A film frame with sprocket holes and edge print, holding one artwork. */
export default function FilmFrame({ piece, edge, frameNo, className, live = false }: { piece: number; edge: string; frameNo: string; className?: string; live?: boolean }) {
  const holes = Array.from({ length: 9 });
  return (
    <div className={`bg-[#141210] px-[2.2%] py-[1.2%] shadow-[0_40px_80px_-40px_rgba(0,0,0,.7)] ${className ?? ""}`} aria-hidden="true">
      <div className="flex justify-between px-[3%] pb-[1.4%]">
        {holes.map((_, i) => (
          <span key={i} className="h-[0.7vw] max-h-3 min-h-1.5 w-[1.1vw] max-w-5 min-w-2 rounded-[2px] bg-[#e9e6dc]" />
        ))}
      </div>
      <div className="flex items-center justify-between px-[1%] pb-[0.8%] font-mono text-[clamp(7px,0.75vw,11px)] font-bold tracking-[0.18em] text-volt">
        <span>{edge}</span>
        <span>{frameNo}</span>
        <span>{edge}</span>
      </div>
      <div className="relative aspect-[3/2] overflow-hidden">
        {live ? (
          <ArtCanvas piece={piece} className="absolute inset-0" poster sizes="(min-width: 1024px) 50vw, 90vw" />
        ) : (
          <Image src={ART_PIECES[piece].still} alt="" fill sizes="(min-width: 1024px) 40vw, 80vw" className="object-cover" />
        )}
      </div>
      <div className="flex items-center justify-between px-[1%] pt-[0.8%] font-mono text-[clamp(7px,0.75vw,11px)] font-bold tracking-[0.18em] text-volt">
        <span>▸ {frameNo}A</span>
        <span>{edge}</span>
      </div>
      <div className="flex justify-between px-[3%] pt-[1.4%]">
        {holes.map((_, i) => (
          <span key={i} className="h-[0.7vw] max-h-3 min-h-1.5 w-[1.1vw] max-w-5 min-w-2 rounded-[2px] bg-[#e9e6dc]" />
        ))}
      </div>
    </div>
  );
}
