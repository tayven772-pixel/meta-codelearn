import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Code2, Command, FolderKanban, Home, Search, Settings, Tag, X } from 'lucide-react';
import { useLocation } from 'wouter';
import { languageFor } from './data/academy';
import { courses, courseHref, courseLessonHref } from './data/courses';

const destinations = [
  { label: 'Explore dashboard', detail: 'Your progress and learning paths', href: '/', keywords: 'home dashboard progress', icon: Home },
  { label: 'Language courses', detail: 'Browse independent courses and lessons', href: '/courses', keywords: 'learn courses tracks lessons', icon: BookOpen },
  { label: 'Project build tracks', detail: 'Games, websites, apps and mods', href: '/play', keywords: 'projects build games apps mods', icon: Code2 },
  { label: 'Code playground', detail: 'Run HTML, CSS, and JavaScript', href: '/playground', keywords: 'editor code run html css javascript', icon: Code2 },
  { label: 'Your projects', detail: 'Create and continue building', href: '/projects', keywords: 'files projects website game app', icon: FolderKanban },
  { label: 'Settings', detail: 'Preferences and account controls', href: '/settings', keywords: 'theme accessibility preferences', icon: Settings },
  { label: 'Plans and pricing', detail: 'Compare available plans', href: '/pricing', keywords: 'billing credits pro price', icon: Tag },
];

export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [location, setLocation] = useLocation();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(true);
      } else if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  useEffect(() => {
    setOpen(false);
    // Run after Wouter has committed the destination page so its layout cannot
    // restore the previous page's scroll position over this reset.
    window.requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' }));
  }, [location]);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const pages = destinations
      .filter((item) => !normalized || `${item.label} ${item.detail} ${item.keywords}`.toLowerCase().includes(normalized))
      .map((item) => ({ ...item, key: item.href, group: 'Pages' }));
    const courseResults = courses.filter(course => normalized && `${languageFor(course.languageId).name} ${course.title} ${course.description}`.toLowerCase().includes(normalized)).map(course => ({ label: `${languageFor(course.languageId).name} course`, detail: `${course.lessons.length} lessons and final project`, href: courseHref(course.languageId), key: `course-${course.languageId}`, group: 'Courses', icon: BookOpen }));
    const lessonResults = courses.flatMap(course => course.lessons.filter(lesson => normalized && `${languageFor(course.languageId).name} ${lesson.title} ${lesson.concept}`.toLowerCase().includes(normalized)).map(lesson => ({ label: `${languageFor(course.languageId).name}: ${lesson.title}`, detail: `Lesson · ${lesson.minutes} min · ${lesson.level}`, href: courseLessonHref(course.languageId, lesson.id), key: `${course.languageId}-${lesson.id}`, group: 'Lessons', icon: BookOpen }))).slice(0,5);
    return [...pages, ...courseResults, ...lessonResults].slice(0, 9);
  }, [query]);

  const goTo = (href: string) => {
    setOpen(false);
    setLocation(href);
  };

  return (
    <>
      <button type="button" className="global-search-trigger" onClick={() => setOpen(true)} aria-label="Search Meta Code" title="Search Meta Code (Ctrl+K)">
        <Search aria-hidden="true" /><span>Search</span><kbd><Command aria-hidden="true" /> K</kbd>
      </button>
      {open && (
        <div className="global-search-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
          <section className="global-search-dialog" role="dialog" aria-modal="true" aria-labelledby="global-search-title">
            <h2 id="global-search-title" className="global-search-sr-only">Search Meta Code</h2>
            <div className="global-search-input-row">
              <Search aria-hidden="true" />
              <input ref={inputRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search pages and lessons…" aria-label="Search pages and lessons" />
              <button type="button" onClick={() => setOpen(false)} aria-label="Close search"><X aria-hidden="true" /></button>
            </div>
            <div className="global-search-results" role="listbox" aria-label="Search results">
              {results.length ? results.map((result) => {
                const Icon = result.icon;
                return (
                  <button type="button" key={result.key} role="option" aria-selected="false" className="global-search-result" onClick={() => goTo(result.href)}>
                    <span className="global-search-result-icon"><Icon aria-hidden="true" /></span>
                    <span className="global-search-result-copy"><strong>{result.label}</strong><small>{result.detail}</small></span>
                    <ArrowRight aria-hidden="true" className="global-search-result-arrow" />
                  </button>
                );
              }) : <p className="global-search-empty">No matches. Try a page name or lesson topic.</p>}
            </div>
            <footer className="global-search-footer"><span>Navigate anywhere in Meta Code</span><span><kbd>Esc</kbd> to close</span></footer>
          </section>
        </div>
      )}
    </>
  );
}
