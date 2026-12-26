import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BadgeDollarSign,
  BookOpen,
  CandlestickChart,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  HelpCircle,
  Hexagon,
  Link2,
  Monitor,
  Moon,
  Percent,
  Search,
  Sun,
  X,
} from 'lucide-react';
import logo from './images/1.png';
import { EDUCATION_PAGES, EducationIconType, EducationPage } from './educationData';

const BitcoinCircleIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9.5" />
    <path d="M9.5 8h3.75a2 2 0 0 1 0 4H9.5V8Z" />
    <path d="M9.5 12h4.25a2 2 0 0 1 0 4H9.5v-4Z" />
    <path d="M11 6.5V8M13 6.5V8M11 16v1.5M13 16v1.5" />
  </svg>
);

const ParachuteIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M4 11a8 8 0 0 1 16 0Z" />
    <path d="M4 11l8 8 8-8" />
    <path d="M9 11l3 8 3-8" />
    <rect x="10.5" y="19" width="3" height="2.5" rx="0.5" />
  </svg>
);

const renderPageIcon = (type: EducationIconType, className = 'w-4 h-4') => {
  switch (type) {
    case 'bitcoin':
      return <BitcoinCircleIcon className={className} />;
    case 'question':
      return <HelpCircle className={className} />;
    case 'warning':
      return <AlertTriangle className={className} />;
    case 'money':
      return <BadgeDollarSign className={className} />;
    case 'chart':
      return <CandlestickChart className={className} />;
    case 'percent':
      return <Percent className={className} />;
    case 'nft':
      return <Hexagon className={className} />;
    case 'airdrop':
      return <ParachuteIcon className={className} />;
    case 'doc':
      return <FileText className={className} />;
    case 'link':
      return <Link2 className={className} />;
  }
};

type DocsThemeMode = 'light' | 'system' | 'dark';

export const EducationView = ({ onBack }: { onBack: () => void }) => {
  const [activeId, setActiveId] = useState<string>(EDUCATION_PAGES[0].id);
  const [themeMode, setThemeMode] = useState<DocsThemeMode>('dark');
  const [copied, setCopied] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const activeIndex = EDUCATION_PAGES.findIndex((p) => p.id === activeId);
  const currentPage: EducationPage = EDUCATION_PAGES[activeIndex >= 0 ? activeIndex : 0];
  const prevPage = activeIndex > 0 ? EDUCATION_PAGES[activeIndex - 1] : null;
  const nextPage = activeIndex < EDUCATION_PAGES.length - 1 ? EDUCATION_PAGES[activeIndex + 1] : null;

  const isLight =
    themeMode === 'light' ||
    (themeMode === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: light)').matches);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return EDUCATION_PAGES;
    return EDUCATION_PAGES.filter((page) => {
      if (page.title.toLowerCase().includes(q)) return true;
      return page.blocks.some((b) => {
        if (b.text?.toLowerCase().includes(q)) return true;
        if (b.items?.some((it) => it.body.toLowerCase().includes(q) || it.title?.toLowerCase().includes(q))) {
          return true;
        }
        return false;
      });
    });
  }, [searchQuery]);

  const handleCopy = () => {
    const text = [
      currentPage.title,
      '',
      ...currentPage.blocks
        .filter((b) => b.text)
        .map((b) => b.text as string),
    ].join('\n');
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const selectPage = (id: string) => {
    setActiveId(id);
    setMobileNavOpen(false);
    setIsSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const bgPage = isLight ? 'bg-[#ffffff] text-[#5f636c]' : 'bg-[#1d1d1d] text-[#bec0c5]';
  const bgHeader = isLight ? 'bg-[#ffffff]/95 border-[#e2e6ec]' : 'bg-[#1d1d1d]/95 border-[#2c2d2f]';
  const bgCard = isLight ? 'bg-[#f9fafb] border-[#e2e6ec]' : 'bg-[#222223] border-[#383a3c]';
  const borderSubtle = isLight ? 'border-[#e2e6ec]' : 'border-[#303234]';
  const headingColor = isLight ? 'text-[#1c1d1f]' : 'text-[#feffff]';
  const mutedColor = isLight ? 'text-[#6c727f]' : 'text-[#8a919c]';
  const activeNavColor = 'text-[#508bfc] font-semibold';
  const inactiveNavColor = isLight
    ? 'text-[#5f636c] hover:text-[#1c1d1f] hover:bg-[#f3f4f6]'
    : 'text-[#bec0c5] hover:text-[#feffff] hover:bg-[#2b2c2d]';

  return (
    <div
      className={`min-h-screen w-full transition-colors duration-200 pb-14 ${bgPage}`}
      style={{ fontFamily: '"Inter", system-ui, -apple-system, sans-serif' }}
    >
      {/* Docs Top Header (64px) */}
      <header className={`sticky top-0 z-30 h-16 border-b backdrop-blur-md ${bgHeader}`}>
        <div className="max-w-screen-2xl mx-auto h-full px-4 sm:px-6 md:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onBack}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                isLight
                  ? 'border-[#e2e6ec] text-[#5f636c] hover:text-[#1c1d1f] hover:bg-[#f3f4f6]'
                  : 'border-[#383a3c] text-[#bec0c5] hover:text-[#feffff] hover:bg-[#2b2c2d]'
              }`}
              title="Back to Samosa Money Printers"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">SMP</span>
            </button>

            <button
              onClick={() => selectPage(EDUCATION_PAGES[0].id)}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <img
                src={logo}
                alt="Samosa Money Printers"
                className="w-8 h-8 rounded-md object-cover border border-white/15 shrink-0"
              />
              <span className={`text-base font-bold tracking-tight ${headingColor}`}>
                SMP Education
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Search Pill */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className={`flex items-center justify-between gap-4 px-3 py-1.5 rounded-lg border text-sm transition-colors cursor-pointer min-w-[140px] sm:min-w-[190px] ${
                isLight
                  ? 'bg-[#f9fafb] border-[#e2e6ec] text-[#6c727f] hover:border-[#cbd5e1]'
                  : 'bg-[#222223] border-[#383a3c] text-[#8a919c] hover:border-[#4b4e52]'
              }`}
            >
              <span className="flex items-center gap-2">
                <Search className="w-3.5 h-3.5" />
                <span className="text-xs sm:text-sm">Search...</span>
              </span>
              <kbd
                className={`hidden sm:inline-flex items-center px-1.5 py-0.5 text-[11px] font-medium rounded border ${
                  isLight ? 'border-[#e2e6ec] bg-white text-[#6c727f]' : 'border-[#383a3c] bg-[#1d1d1d] text-[#8a919c]'
                }`}
              >
                ⌘ K
              </kbd>
            </button>

            {/* Mobile Sidebar Toggle */}
            <button
              onClick={() => setMobileNavOpen((v) => !v)}
              className={`lg:hidden px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                isLight ? 'border-[#e2e6ec] text-[#1c1d1f]' : 'border-[#383a3c] text-[#feffff]'
              }`}
            >
              {mobileNavOpen ? 'Close' : 'Topics'}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className={`lg:hidden border-b px-4 py-3 ${borderSubtle} ${isLight ? 'bg-[#f9fafb]' : 'bg-[#222223]'}`}>
          <nav className="space-y-0.5">
            {EDUCATION_PAGES.map((page) => {
              const active = page.id === currentPage.id;
              return (
                <button
                  key={page.id}
                  onClick={() => selectPage(page.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-left transition-colors cursor-pointer ${
                    active ? activeNavColor : inactiveNavColor
                  }`}
                >
                  <span className={active ? 'text-[#346ddb]' : mutedColor}>
                    {renderPageIcon(page.icon, 'w-4 h-4')}
                  </span>
                  <span className="truncate">{page.title}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Main 3-Column Docs Shell */}
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 md:px-8 flex">
        {/* Left Sidebar (288px) */}
        <aside className="hidden lg:flex flex-col justify-between w-72 shrink-0 sticky top-16 h-[calc(100vh-64px-36px)] py-4 pr-4">
          <nav className="space-y-0.5 overflow-y-auto pr-1">
            {EDUCATION_PAGES.map((page) => {
              const active = page.id === currentPage.id;
              return (
                <button
                  key={page.id}
                  onClick={() => selectPage(page.id)}
                  className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm text-left transition-colors cursor-pointer ${
                    active ? activeNavColor : inactiveNavColor
                  }`}
                >
                  <span className={active ? 'text-[#346ddb]' : mutedColor}>
                    {renderPageIcon(page.icon, 'w-4 h-4')}
                  </span>
                  <span className="truncate">{page.title}</span>
                </button>
              );
            })}
          </nav>

          {/* Footer Badge */}
          <div className="pt-3">
            <div
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-xs font-medium ${bgCard} ${mutedColor}`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Samosa Money Printers · Docs</span>
            </div>
          </div>
        </aside>

        {/* Main Content Column */}
        <main className="flex-1 min-w-0 py-8 md:py-10 lg:px-10">
          <div className="max-w-3xl mx-auto">
            {/* Page Header */}
            <header className="mb-6 space-y-3">
              {/* Right-floated Copy button */}
              <div className="float-right ml-4">
                <button
                  onClick={handleCopy}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium shadow-xs transition-colors cursor-pointer ${bgCard} ${
                    isLight ? 'hover:bg-[#f3f4f6] text-[#5f636c]' : 'hover:bg-[#2b2c2d] text-[#bec0c5]'
                  }`}
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <h1 className={`text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight leading-tight flex items-center gap-3 ${headingColor}`}>
                <span className={mutedColor}>{renderPageIcon(currentPage.icon, 'w-8 h-8')}</span>
                <span>{currentPage.title}</span>
              </h1>
            </header>

            {/* Body Stack */}
            <div className="space-y-5 text-[15px] sm:text-base leading-7">
              {currentPage.blocks.map((block, i) => {
                if (block.type === 'paragraph') {
                  return <p key={i}>{block.text}</p>;
                }

                if (block.type === 'heading') {
                  return (
                    <h2 key={i} className={`text-xl font-bold pt-2 ${headingColor}`}>
                      {block.text}
                    </h2>
                  );
                }

                if (block.type === 'list' && block.items) {
                  return (
                    <ul key={i} className="list-disc pl-6 space-y-2">
                      {block.items.map((item, idx) => (
                        <li key={idx}>
                          {item.title && <strong className={headingColor}>{item.title}: </strong>}
                          <span>{item.body}</span>
                        </li>
                      ))}
                    </ul>
                  );
                }

                if (block.type === 'walletCard') {
                  return (
                    <div
                      key={i}
                      className={`rounded-lg border p-6 flex flex-col items-center justify-center gap-3 ${bgCard}`}
                    >
                      <div className="w-16 h-16 rounded-2xl bg-[#ab9ff2] flex items-center justify-center shadow-md">
                        <svg viewBox="0 0 32 32" className="w-10 h-10 text-white" fill="currentColor" aria-hidden="true">
                          <path d="M16 5C9.9 5 5 9.9 5 16c0 4.5 2.7 8.4 6.6 10.1.8.3 1.4-.3 1.4-1.1v-1.2c0-.5.4-.9.9-.9h4.2c.5 0 .9.4.9.9v1.2c0 .8.6 1.4 1.4 1.1C24.3 24.4 27 20.5 27 16c0-6.1-4.9-11-11-11zm-3.5 11.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm7 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" />
                        </svg>
                      </div>
                      <span className={`text-xs font-medium ${mutedColor}`}>{block.walletName}</span>
                    </div>
                  );
                }

                if (block.type === 'video' && block.videoUrl) {
                  return (
                    <div
                      key={i}
                      className={`relative w-full pb-[56.25%] rounded-sm border overflow-hidden ${borderSubtle} bg-black`}
                    >
                      <iframe
                        src={block.videoUrl}
                        title={block.videoTitle || currentPage.title}
                        className="absolute inset-0 w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  );
                }

                if (block.type === 'resources' && block.groups) {
                  return (
                    <div key={i} className="space-y-6 pt-1">
                      {block.groups.map((group) => (
                        <div key={group.category} className="space-y-2.5">
                          <h3 className={`text-lg font-bold ${headingColor}`}>{group.category}</h3>
                          {group.links && (
                            <ul className="list-disc pl-6 space-y-1.5">
                              {group.links.map((l) => (
                                <li key={l.url}>
                                  <a
                                    href={l.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 text-[#508bfc] hover:underline"
                                  >
                                    <span>{l.name}</span>
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                </li>
                              ))}
                            </ul>
                          )}
                          {group.subgroups &&
                            group.subgroups.map((sub) => (
                              <div key={sub.label} className="pl-2 space-y-1.5">
                                <p className={`text-sm font-semibold ${headingColor}`}>{sub.label}</p>
                                <ul className="list-disc pl-6 space-y-1.5">
                                  {sub.links.map((l) => (
                                    <li key={l.url}>
                                      <a
                                        href={l.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1.5 text-[#508bfc] hover:underline"
                                      >
                                        <span>{l.name}</span>
                                        <ExternalLink className="w-3.5 h-3.5" />
                                      </a>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                        </div>
                      ))}
                    </div>
                  );
                }

                return null;
              })}
            </div>

            {/* Pagination Footer */}
            <div className={`mt-8 grid gap-4 ${prevPage && nextPage ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
              {prevPage && (
                <button
                  onClick={() => selectPage(prevPage.id)}
                  className={`group rounded-xl border p-4 text-left transition-colors cursor-pointer flex items-center justify-between ${bgCard} hover:border-[#508bfc]`}
                >
                  <ChevronLeft className={`w-4 h-4 shrink-0 ${mutedColor} group-hover:text-[#508bfc]`} />
                  <div className="min-w-0 flex-1 pl-3">
                    <p className={`text-xs ${mutedColor}`}>Previous</p>
                    <p className={`text-sm font-semibold truncate group-hover:text-[#508bfc] ${headingColor}`}>
                      {prevPage.title}
                    </p>
                  </div>
                </button>
              )}

              {nextPage && (
                <button
                  onClick={() => selectPage(nextPage.id)}
                  className={`group rounded-xl border p-4 text-right transition-colors cursor-pointer flex items-center justify-between ${bgCard} hover:border-[#508bfc]`}
                >
                  <div className="min-w-0 flex-1 pr-3">
                    <p className={`text-xs ${mutedColor}`}>Next</p>
                    <p className={`text-sm font-semibold truncate group-hover:text-[#508bfc] ${headingColor}`}>
                      {nextPage.title}
                    </p>
                  </div>
                  <ChevronRight className={`w-4 h-4 shrink-0 ${mutedColor} group-hover:text-[#508bfc]`} />
                </button>
              )}
            </div>

            {/* Timestamp Footer */}
            <p className={`mt-6 text-sm ${mutedColor}`}>{currentPage.lastUpdated}</p>
          </div>
        </main>

        {/* Right Spacer + Bottom-Right 3-Way Theme Switcher */}
        <aside className="hidden xl:flex flex-col justify-end w-56 shrink-0 sticky top-16 h-[calc(100vh-64px-36px)] py-4 pl-4">
          <div className="flex justify-end">
            <div
              role="radiogroup"
              aria-label="Theme"
              className={`inline-flex items-center gap-1 p-1 rounded-full border ${bgCard}`}
            >
              {(
                [
                  { mode: 'light', icon: <Sun className="w-3.5 h-3.5" />, label: 'Light' },
                  { mode: 'system', icon: <Monitor className="w-3.5 h-3.5" />, label: 'System' },
                  { mode: 'dark', icon: <Moon className="w-3.5 h-3.5" />, label: 'Dark' },
                ] as const
              ).map((item) => {
                const selected = themeMode === item.mode;
                return (
                  <button
                    key={item.mode}
                    onClick={() => setThemeMode(item.mode)}
                    title={item.label}
                    aria-checked={selected}
                    role="radio"
                    className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#346ddb]/25 text-[#508bfc]'
                        : `${mutedColor} hover:text-[#feffff]`
                    }`}
                  >
                    {item.icon}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Search Modal (⌘K) */}
      {isSearchOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center pt-20 px-4"
          onClick={() => setIsSearchOpen(false)}
        >
          <div
            className={`w-full max-w-lg rounded-xl border shadow-2xl overflow-hidden ${bgCard}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`flex items-center gap-3 px-4 py-3 border-b ${borderSubtle}`}>
              <Search className={`w-4 h-4 ${mutedColor}`} />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search SMP docs..."
                className={`flex-1 bg-transparent outline-none text-sm ${headingColor}`}
              />
              <button
                onClick={() => setIsSearchOpen(false)}
                className={`p-1 rounded hover:bg-black/20 cursor-pointer ${mutedColor}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 space-y-0.5">
              {searchResults.length === 0 ? (
                <p className={`text-sm px-3 py-6 text-center ${mutedColor}`}>No matching pages found.</p>
              ) : (
                searchResults.map((page) => (
                  <button
                    key={page.id}
                    onClick={() => selectPage(page.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-left transition-colors cursor-pointer ${
                      page.id === currentPage.id ? activeNavColor : inactiveNavColor
                    }`}
                  >
                    <span className={page.id === currentPage.id ? 'text-[#346ddb]' : mutedColor}>
                      {renderPageIcon(page.icon, 'w-4 h-4')}
                    </span>
                    <span className="truncate">{page.title}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
