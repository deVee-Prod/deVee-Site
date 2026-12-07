import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { EXCLUSIVE_PLUGINS, type ExclusivePlugin } from '../data/exclusivePlugins';
import { DownloadNoticeDialog, type PendingDownload } from '../components/DownloadNoticeDialog';
import { DriftingGridBackground } from '../components/DriftingGridBackground';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { navigateTo } from '../router';

interface ExclusivePluginPageProps {
  plugin: ExclusivePlugin;
}

export function ExclusivePluginPage({ plugin }: ExclusivePluginPageProps) {
  const [user, setUser] = useState<any>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [pendingDownload, setPendingDownload] = useState<PendingDownload | null>(null);

  useEffect(() => {
    document.title = plugin.seoTitle;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [plugin.seoTitle, plugin.id]);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
    };
    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleDownload = async () => {
    if (!user) {
      try {
        try {
          sessionStorage.setItem('devee_return_to', window.location.pathname);
        } catch {}
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: window.location.origin,
            queryParams: {
              access_type: 'offline',
              prompt: 'select_account',
            },
          },
        });
        if (error) throw error;
      } catch (error) {
        console.error('Authentication error:', error);
      }
      return;
    }

    setPendingDownload({
      name: plugin.name,
      fileName: plugin.storageFile,
      windowsFileName: plugin.windowsStorageFile,
      bucket: plugin.bucket,
      img: plugin.img,
      formats: plugin.formats,
    });
  };

  const handleConfirmDownload = async (
    item: PendingDownload,
    resolvedFileName: string
  ) => {
    setIsDownloading(true);
    try {
      const { data, error } = await supabase.storage
        .from(item.bucket)
        .createSignedUrl(resolvedFileName, 60);

      if (error) throw error;

      if (data?.signedUrl) {
        const a = document.createElement('a');
        a.href = data.signedUrl;
        a.download = resolvedFileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Error downloading plugin:', error);
      alert(
        `There was an issue downloading "${resolvedFileName}". Please make sure the file is uploaded in the "${item.bucket}" bucket or try again shortly.`
      );
    } finally {
      setIsDownloading(false);
    }
  };

  const ctaLabel = isDownloading
    ? 'Preparing Download...'
    : user
      ? plugin.downloadLabel
      : 'Sign In To Download';

  return (
    <div className="min-h-screen text-white selection:bg-orange-500 selection:text-white overflow-x-clip">
      <DriftingGridBackground />

      <div className="relative z-10">
        <Header />

        <main id="main-content" tabIndex={-1} className="max-w-4xl mx-auto px-5 pt-4 sm:pt-8 pb-20 sm:pb-24">
          {/* Minimal Text Plugin Switcher (matches main Header nav typography) */}
          <nav
            aria-label="deVee Exclusive Plugins"
            className="flex items-center justify-center gap-5 sm:gap-7 mb-9 sm:mb-12"
            style={{ fontFamily: "'Montserrat Nav', sans-serif" }}
          >
            {EXCLUSIVE_PLUGINS.map((item, idx) => {
              const isCurrent = item.id === plugin.id;
              return (
                <React.Fragment key={item.id}>
                  {idx > 0 && (
                    <span className="text-white/15 text-[10px] select-none" aria-hidden="true">
                      /
                    </span>
                  )}
                  <a
                    href={`/plugins/${item.slug}`}
                    onClick={(e) => navigateTo(`/plugins/${item.slug}`, e)}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`relative pb-1.5 text-[11px] sm:text-xs font-medium uppercase tracking-[0.22em] transition-colors duration-200 ${
                      isCurrent
                        ? 'text-white after:content-[""] after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:bg-orange-500'
                        : 'text-white/40 hover:text-white/85'
                    }`}
                  >
                    {item.name}
                  </a>
                </React.Fragment>
              );
            })}
          </nav>

          {/* Hero Stage */}
          <section className="flex flex-col items-center text-center">
            <h1 className="text-3xl sm:text-5xl font-black tracking-wide text-white drop-shadow-md">
              <span className="sr-only">deVee </span>
              {plugin.name}{' '}
              <span className="block sm:inline text-white/40 font-light text-xl sm:text-3xl md:text-4xl mt-1 sm:mt-0">
                — {plugin.tagline}
              </span>
            </h1>

            {/* Plugin Hardware Frame with Signature Studio Floor Reflection */}
            <div
              className="w-full max-w-[780px] mt-7 sm:mt-9 mb-10 sm:mb-12 relative rounded-xl sm:rounded-2xl overflow-hidden bg-[#0c0c0e] ring-1 ring-orange-500/45 shadow-[0_32px_76px_-15px_rgba(249,115,22,0.32),0_28px_70px_rgba(0,0,0,0.9),inset_0_0_0_1px_rgba(255,255,255,0.14)]"
              style={{
                WebkitBoxReflect:
                  'below 10px linear-gradient(transparent 74%, rgba(255,255,255,0.11))',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/5 via-transparent to-orange-500/5 z-10"
              />
              <img
                src={plugin.img}
                alt={`${plugin.brandName} — ${plugin.subtitle}`}
                width={plugin.imgWidth}
                height={plugin.imgHeight}
                fetchPriority="high"
                decoding="async"
                className="w-full h-auto block"
              />
            </div>

            {/* Concise Copy & Primary Download CTA (matching main PluginsSection) */}
            <p className="text-white/65 text-sm sm:text-base max-w-2xl leading-relaxed font-light mb-7">
              {plugin.homeSummary}
              <br />
              <span className="inline-block mt-2">
                {plugin.homeSecondary}{' '}
                <span className="text-orange-400 font-bold">{plugin.formats}</span>
              </span>
            </p>

            <button
              type="button"
              disabled={isDownloading}
              onClick={handleDownload}
              className={`group relative inline-flex items-center gap-2.5 sm:gap-3 px-8 py-3.5 sm:px-10 sm:py-4 bg-gradient-to-r ${plugin.accentFrom} ${plugin.accentTo} hover:brightness-110 disabled:opacity-60 rounded-full shadow-[0_0_30px_rgba(249,115,22,0.4)] hover:shadow-[0_0_42px_rgba(249,115,22,0.62)] transition-all duration-300`}
            >
              <Download className="w-4 h-4 sm:w-5 sm:h-5 text-white group-hover:-translate-y-0.5 transition-transform duration-300" />
              <span className="font-bold uppercase tracking-widest text-xs sm:text-sm text-white drop-shadow-md">
                {ctaLabel}
              </span>
            </button>

            <p className="mt-3.5 text-white/40 text-xs font-light tracking-wide">
              Free · {plugin.version} · {plugin.platform}
            </p>
          </section>

          {/* Hairline Divider */}
          <div className="w-full max-w-md h-px bg-gradient-to-r from-transparent via-white/15 to-transparent mx-auto my-14 sm:my-16" />

          {/* Architecture Highlights — Open Editorial Grid */}
          <section aria-labelledby="features-heading">
            <h2
              id="features-heading"
              className="text-[11px] font-bold uppercase tracking-[0.28em] text-white/40 mb-6"
            >
              Inside {plugin.name}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
              {plugin.highlights.map((feat) => (
                <div key={feat.label} className="border-t border-white/10 pt-5">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.24em] text-orange-400/90">
                    {feat.label}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-white mt-1.5 mb-2 tracking-tight">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-white/55 font-light leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Hairline Divider */}
          <div className="w-full max-w-md h-px bg-gradient-to-r from-transparent via-white/15 to-transparent mx-auto my-14 sm:my-16" />

          {/* Specifications & Installation — Open Two-Column Layout */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-[0.28em] text-white/40 mb-5">
                Specifications
              </h2>
              <dl className="divide-y divide-white/8 border-t border-white/10">
                {plugin.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-6"
                  >
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40 shrink-0">
                      {spec.label}
                    </dt>
                    <dd className="text-sm text-white/85 font-light sm:text-right">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-[0.28em] text-white/40 mb-5">
                Installation
              </h2>
              <ol className="divide-y divide-white/8 border-t border-white/10">
                {plugin.installSteps.map((step, i) => (
                  <li key={i} className="py-3.5 flex items-baseline gap-4">
                    <span className="text-xs font-mono text-orange-400/85 shrink-0">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <p className="text-sm text-white/65 font-light leading-relaxed">
                      {step}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Hairline Divider */}
          <div className="w-full max-w-md h-px bg-gradient-to-r from-transparent via-white/15 to-transparent mx-auto my-14 sm:my-16" />

          {/* FAQ — Native Non-Exclusive <details> Accordion */}
          <section className="plugin-faq-accordion" aria-labelledby="plugin-faq-heading">
            <h2
              id="plugin-faq-heading"
              className="text-[11px] font-bold uppercase tracking-[0.28em] text-white/40 mb-5"
            >
              FAQ
            </h2>
            <div className="divide-y divide-white/10 border-y border-white/10">
              {plugin.faqs.map((faq) => (
                <details key={faq.question} className="plugin-faq-item">
                  <summary className="plugin-faq-summary py-4 text-sm sm:text-base font-medium text-white/85 hover:text-white cursor-pointer select-none transition-colors">
                    {faq.question}
                  </summary>
                  <div className="pl-6 pb-4 pt-0.5 text-sm text-white/55 font-light leading-relaxed">
                    {faq.answer}
                  </div>
                </details>
              ))}
            </div>
          </section>

          {/* Quiet Unboxed Bottom Download Action */}
          <div className="mt-14 sm:mt-16 flex flex-col items-center text-center gap-3.5">
            <button
              type="button"
              disabled={isDownloading}
              onClick={handleDownload}
              className={`group inline-flex items-center gap-2.5 px-8 py-3.5 bg-gradient-to-r ${plugin.accentFrom} ${plugin.accentTo} hover:brightness-110 disabled:opacity-60 rounded-full shadow-[0_0_28px_rgba(249,115,22,0.38)] hover:shadow-[0_0_40px_rgba(249,115,22,0.58)] transition-all duration-300`}
            >
              <Download className="w-4 h-4 text-white group-hover:-translate-y-0.5 transition-transform duration-300" />
              <span className="font-bold uppercase tracking-widest text-xs text-white drop-shadow-md">
                {ctaLabel}
              </span>
            </button>
            <p className="text-white/35 text-xs font-light tracking-wide">
              {plugin.brandName} · {plugin.formats}
            </p>
          </div>
        </main>

        <Footer />
      </div>

      <DownloadNoticeDialog
        pending={pendingDownload}
        isDownloading={isDownloading}
        onConfirm={handleConfirmDownload}
        onClose={() => setPendingDownload(null)}
      />

      <style dangerouslySetInnerHTML={{ __html: `
        .plugin-faq-summary {
          list-style: none;
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .plugin-faq-summary::-webkit-details-marker {
          display: none;
        }
        .plugin-faq-summary::before {
          content: "";
          inline-size: 0.8em;
          block-size: 0.8em;
          flex-shrink: 0;
          background-color: #fb923c;
          mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E") no-repeat center / contain;
          -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E") no-repeat center / contain;
          rotate: -90deg;
        }
        details.plugin-faq-item[open] > .plugin-faq-summary::before {
          rotate: 0deg;
        }
        details.plugin-faq-item::details-content {
          interpolate-size: allow-keywords;
          overflow: clip;
          contain: layout;
        }
        details.plugin-faq-item:not([open])::details-content {
          block-size: 0;
        }
        @media (prefers-reduced-motion: no-preference) {
          .plugin-faq-summary::before {
            transition: rotate 0.2s ease;
          }
          details.plugin-faq-item::details-content {
            transition: block-size, content-visibility, display;
            transition-duration: 0.26s;
            transition-timing-function: ease-in-out;
            transition-behavior: allow-discrete;
          }
        }
      `}} />
    </div>
  );
}
