import {Menu, X} from 'lucide-react';
import {useState} from 'react';

interface NavbarProps {
  onSubmitJump: () => void;
}

export function Navbar({onSubmitJump}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-stone-900/10 bg-[#FAF8F4]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          className="font-display text-xl font-semibold tracking-tight text-[#1A1917] no-underline whitespace-nowrap shrink-0"
        >
          Larder &amp; Table
        </a>

        {/* Zone 2: 4 single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
        >
          <a
            href="#gallery"
            className="text-[#57534E] no-underline hover:text-[#1A1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Gallery
          </a>
          <a
            href="#submit-recipe"
            className="text-[#57534E] no-underline hover:text-[#1A1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Submit Recipe
          </a>
          <a
            href="#themealdb-explorer"
            className="text-[#57534E] no-underline hover:text-[#1A1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            TheMealDB
          </a>
          <a
            href="#deliverables"
            className="text-[#57534E] no-underline hover:text-[#1A1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Deliverables
          </a>
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onSubmitJump}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#1F4D3A] px-4 py-2 text-sm font-medium text-white hover:bg-[#173A2B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4D3A] transition-colors whitespace-nowrap shrink-0 cursor-pointer border-0"
          >
            Add Recipe
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden items-center justify-center rounded-lg border border-stone-900/15 bg-white p-2 text-[#1A1917] cursor-pointer"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-stone-900/10 bg-[#FAF8F4] px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-3 text-sm font-medium">
            <a
              href="#gallery"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 text-[#1A1917] no-underline"
            >
              Gallery
            </a>
            <a
              href="#submit-recipe"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 text-[#1A1917] no-underline"
            >
              Submit Recipe
            </a>
            <a
              href="#themealdb-explorer"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 text-[#1A1917] no-underline"
            >
              TheMealDB
            </a>
            <a
              href="#deliverables"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 text-[#1A1917] no-underline"
            >
              Deliverables
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onSubmitJump();
              }}
              className="mt-2 w-full rounded-lg bg-[#1F4D3A] px-4 py-2.5 text-sm font-medium text-white border-0 cursor-pointer"
            >
              Add Recipe
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
