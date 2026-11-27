// The Drunken Crab mascot for the site: heavy eyelids, a mug raised for a toast, the hiccups. Pure SVG + CSS (.tipsy in globals.css).
export default function TipsyCrab({ size = 180, className = "", mug = true }: { size?: number; className?: string; mug?: boolean }) {
  const c = "#E23B2A", d = "#9E1D12";
  return (
    <svg viewBox="0 0 240 200" width={size} height={(size * 200) / 240} className={`tipsy ${className}`} aria-hidden>
      <g fill="#FFF4D6" opacity=".9">
        <circle className="hic" cx="150" cy="52" r="5" /><circle className="hic" style={{ animationDelay: ".9s" }} cx="162" cy="44" r="3.5" /><circle className="hic" style={{ animationDelay: "1.7s" }} cx="142" cy="40" r="2.5" />
      </g>
      <g fill="none" stroke={d} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        <path className="leg l" d="M72 140 L42 150 L32 176" /><path className="leg l" d="M80 152 L56 168 L52 190" /><path className="leg l" d="M68 128 L36 130 L20 150" />
        <path className="leg r" d="M168 140 L198 150 L208 176" /><path className="leg r" d="M160 152 L184 168 L188 190" /><path className="leg r" d="M172 128 L204 130 L220 150" />
      </g>
      {/* right claw, loose */}
      <g className="arm-r">
        <path d="M172 122 C194 114 204 98 206 84" fill="none" stroke={d} strokeWidth="11" strokeLinecap="round" />
        <path d="M190 80 C184 60 198 44 218 46 C212 54 212 62 218 68 C228 60 232 70 226 80 C218 92 196 92 190 80Z" fill={c} stroke={d} strokeWidth="3" />
      </g>
      {/* left claw holding the mug */}
      <g className="arm-l">
        <path d="M68 122 C46 116 36 102 34 88" fill="none" stroke={d} strokeWidth="11" strokeLinecap="round" />
        {mug && (
          <g>
            <path d="M52 52 h12 a10 10 0 0 1 0 22 h-12" fill="none" stroke="#C97A00" strokeWidth="6" />
            <rect x="18" y="42" width="36" height="44" rx="5" fill="#F2A30F" stroke="#C97A00" strokeWidth="3" />
            <path d="M26 50v28M36 50v28M46 50v28" stroke="#FFD466" strokeWidth="3" strokeLinecap="round" />
            <path className="foam" d="M14 44 C12 32 24 28 30 34 C34 24 48 26 48 36 C58 34 60 46 54 48 L18 48 C15 48 14 46 14 44Z" fill="#FFF8E7" stroke="#E8D9B5" strokeWidth="2" />
          </g>
        )}
        <path d="M22 84 C18 70 30 62 44 68 C40 74 42 80 48 82 C54 76 62 82 58 90 C52 100 28 98 22 84Z" fill={c} stroke={d} strokeWidth="3" />
      </g>
      {/* body */}
      <path d="M104 100 L98 74" stroke={d} strokeWidth="6" strokeLinecap="round" /><path d="M136 100 L144 76" stroke={d} strokeWidth="6" strokeLinecap="round" />
      <path d="M58 132 C58 104 88 92 120 92 C152 92 182 104 182 132 C182 156 154 168 120 168 C86 168 58 156 58 132Z" fill={c} stroke={d} strokeWidth="3.5" />
      <path d="M66 142 C86 164 154 164 174 142 C166 170 74 170 66 142Z" fill={d} opacity=".4" />
      <ellipse cx="94" cy="110" rx="15" ry="5" fill="#fff" opacity=".22" transform="rotate(-16 94 110)" />
      {/* sleepy eyes */}
      <circle cx="98" cy="66" r="14" fill="#fff" stroke={d} strokeWidth="3" /><circle cx="146" cy="68" r="14" fill="#fff" stroke={d} strokeWidth="3" />
      <circle cx="102" cy="72" r="5" fill="#0E1F2B" /><circle cx="142" cy="74" r="5" fill="#0E1F2B" />
      <rect className="lid" x="83" y="51" width="30" height="24" rx="12" fill={c} /><rect className="lid" x="131" y="53" width="30" height="24" rx="12" fill={c} />
      <path d="M84 62 h28" stroke={d} strokeWidth="3" strokeLinecap="round" /><path d="M132 64 h28" stroke={d} strokeWidth="3" strokeLinecap="round" />
      {/* crooked grin + blush */}
      <path d="M102 134 C112 146 130 144 138 130" fill="none" stroke="#0E1F2B" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="86" cy="128" rx="8" ry="5" fill="#FF8E7A" opacity=".6" /><ellipse cx="156" cy="126" rx="8" ry="5" fill="#FF8E7A" opacity=".6" />
    </svg>
  );
}
