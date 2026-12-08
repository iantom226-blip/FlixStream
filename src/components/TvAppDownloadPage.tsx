import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Smartphone,
  Tv,
} from 'lucide-react';

const STORAGE_GH_OWNER = 'flixstream_gh_owner_v1';
const STORAGE_GH_REPO = 'flixstream_gh_repo_v1';
const STORAGE_CUSTOM_APK = 'flixstream_custom_apk_url_v1';
const STORAGE_SOURCE_MODE = 'flixstream_apk_source_mode_v1';

type SourceMode = 'github' | 'custom' | 'local';

export function TvAppDownloadPage() {
  const [localApkUrl, setLocalApkUrl] = useState<string | null>(null);
  const [sourceMode, setSourceMode] = useState<SourceMode>(() => {
    const saved = localStorage.getItem(STORAGE_SOURCE_MODE);
    if (saved === 'github' || saved === 'custom' || saved === 'local') {
      return saved;
    }
    return 'github';
  });
  const [ghOwner, setGhOwner] = useState<string>(
    () => localStorage.getItem(STORAGE_GH_OWNER) || ''
  );
  const [ghRepo, setGhRepo] = useState<string>(
    () => localStorage.getItem(STORAGE_GH_REPO) || 'flixstream-tv'
  );
  const [customUrl, setCustomUrl] = useState<string>(
    () => localStorage.getItem(STORAGE_CUSTOM_APK) || ''
  );

  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [validationNotice, setValidationNotice] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/android-tv/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.hasLocalApk && data?.localApkUrl) {
          const fullUrl = `${window.location.origin}${data.localApkUrl}`;
          setLocalApkUrl(fullUrl);
          if (!localStorage.getItem(STORAGE_SOURCE_MODE)) {
            setSourceMode('local');
          }
        }
      })
      .catch(() => {
        // Ignore if status check fails
      });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SOURCE_MODE, sourceMode);
      localStorage.setItem(STORAGE_GH_OWNER, ghOwner);
      localStorage.setItem(STORAGE_GH_REPO, ghRepo);
      localStorage.setItem(STORAGE_CUSTOM_APK, customUrl);
    } catch {
      // Ignore storage errors
    }
  }, [sourceMode, ghOwner, ghRepo, customUrl]);

  const resolvedApkUrl = useMemo(() => {
    if (sourceMode === 'local' && localApkUrl) {
      return localApkUrl;
    }
    if (sourceMode === 'custom') {
      return customUrl.trim();
    }
    const cleanOwner = ghOwner.trim();
    const cleanRepo = ghRepo.trim() || 'flixstream-tv';
    if (!cleanOwner) return '';
    return `https://github.com/${encodeURIComponent(cleanOwner)}/${encodeURIComponent(cleanRepo)}/releases/latest/download/FlixStream-TV.apk`;
  }, [sourceMode, localApkUrl, customUrl, ghOwner, ghRepo]);

  // Always render a QR code: either the direct APK link or the current page URL for mobile handoff
  const qrTargetUrl = useMemo(() => {
    if (resolvedApkUrl) return resolvedApkUrl;
    return typeof window !== 'undefined' ? window.location.href : 'https://github.com';
  }, [resolvedApkUrl]);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(qrTargetUrl, {
      width: 280,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0B0D0F',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [qrTargetUrl]);

  const handleCopy = async () => {
    const textToCopy = resolvedApkUrl || qrTargetUrl;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownloadClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!resolvedApkUrl) {
      e.preventDefault();
      setValidationNotice(
        sourceMode === 'github'
          ? 'Enter your GitHub username above to link your built APK release.'
          : 'Paste your direct .apk download URL above first.'
      );
      return;
    }
    setValidationNotice(null);
  };

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 sm:py-12">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center">
        <img
          src="/app-icon.png"
          alt="FlixStream app icon"
          className="h-20 w-20 shrink-0 rounded-2xl border border-white/10 shadow-xl sm:h-24 sm:w-24"
        />
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-white text-balance sm:text-5xl">
            FlixStream for Android TV
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#D1D5DB] sm:text-base">
            Scan the QR code with your phone camera to download{' '}
            <span className="font-semibold text-white">FlixStream-TV.apk</span>{' '}
            directly on mobile, or tap Download APK if you are already on your phone.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#9CA3AF]">
            <span>Android TV 5.0+</span>
            <span aria-hidden="true">·</span>
            <span>16:9 Widescreen</span>
            <span aria-hidden="true">·</span>
            <span>D-Pad Remote</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">v1.0.0</span>
          </div>
        </div>
      </div>

      <div className="grid items-stretch gap-8 lg:grid-cols-[440px_1fr]">
        {/* Left Column: QR Code & Direct Mobile Download */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#14171B] p-6 sm:p-8">
          <div>
            {/* Source Mode Switcher */}
            <div className="mb-5 flex items-center gap-1 rounded-lg bg-[#0B0D0F] p-1">
              {localApkUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setSourceMode('local');
                    setValidationNotice(null);
                  }}
                  className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors ${
                    sourceMode === 'local'
                      ? 'bg-[#22C55E] text-[#050505]'
                      : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  Hosted APK
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSourceMode('github');
                  setValidationNotice(null);
                }}
                className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors ${
                  sourceMode === 'github'
                    ? 'bg-[#22C55E] text-[#050505]'
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                GitHub Release
              </button>
              <button
                type="button"
                onClick={() => {
                  setSourceMode('custom');
                  setValidationNotice(null);
                }}
                className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors ${
                  sourceMode === 'custom'
                    ? 'bg-[#22C55E] text-[#050505]'
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                Custom URL
              </button>
            </div>

            {sourceMode === 'github' && (
              <div className="mb-5 grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="gh-owner"
                    className="mb-1 block text-xs font-medium text-[#9CA3AF]"
                  >
                    GitHub Username
                  </label>
                  <input
                    id="gh-owner"
                    type="text"
                    value={ghOwner}
                    onChange={(e) => {
                      setGhOwner(e.target.value);
                      setValidationNotice(null);
                    }}
                    placeholder="your-username"
                    className="h-9 w-full rounded-lg border border-white/10 bg-[#0B0D0F] px-3 text-sm text-white placeholder-[#6B7280] focus:border-[#22C55E] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="gh-repo"
                    className="mb-1 block text-xs font-medium text-[#9CA3AF]"
                  >
                    Repository Name
                  </label>
                  <input
                    id="gh-repo"
                    type="text"
                    value={ghRepo}
                    onChange={(e) => {
                      setGhRepo(e.target.value);
                      setValidationNotice(null);
                    }}
                    placeholder="flixstream-tv"
                    className="h-9 w-full rounded-lg border border-white/10 bg-[#0B0D0F] px-3 text-sm text-white placeholder-[#6B7280] focus:border-[#22C55E] focus:outline-none"
                  />
                </div>
              </div>
            )}

            {sourceMode === 'custom' && (
              <div className="mb-5">
                <label
                  htmlFor="custom-apk-url"
                  className="mb-1 block text-xs font-medium text-[#9CA3AF]"
                >
                  Direct APK Download URL
                </label>
                <input
                  id="custom-apk-url"
                  type="url"
                  value={customUrl}
                  onChange={(e) => {
                    setCustomUrl(e.target.value);
                    setValidationNotice(null);
                  }}
                  placeholder="https://example.com/FlixStream-TV.apk"
                  className="h-9 w-full rounded-lg border border-white/10 bg-[#0B0D0F] px-3 text-sm text-white placeholder-[#6B7280] focus:border-[#22C55E] focus:outline-none"
                />
              </div>
            )}

            {/* High-Contrast Scannable QR Frame */}
            <div className="flex flex-col items-center rounded-xl border border-white/10 bg-[#0B0D0F] p-6">
              <div className="overflow-hidden rounded-xl bg-white p-3 shadow-lg">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="QR code to download FlixStream Android TV APK"
                    className="h-56 w-56 object-contain"
                  />
                ) : (
                  <div className="flex h-56 w-56 items-center justify-center bg-white text-xs font-medium text-[#0B0D0F]">
                    Generating QR code…
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs font-medium text-[#D1D5DB]">
                <Smartphone className="h-4 w-4 text-[#22C55E]" />
                <span>
                  {resolvedApkUrl
                    ? 'Scan with phone camera to download APK'
                    : 'Scan to open this page on mobile'}
                </span>
              </div>

              {resolvedApkUrl && (
                <p className="mt-2 w-full truncate text-center text-[11px] text-[#6B7280]">
                  {resolvedApkUrl}
                </p>
              )}
            </div>

            {validationNotice && (
              <p className="mt-3 text-xs font-medium text-[#FACC15]">
                {validationNotice}
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={resolvedApkUrl || '#download-apk'}
              download={resolvedApkUrl ? 'FlixStream-TV.apk' : undefined}
              onClick={handleDownloadClick}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#22C55E] px-5 text-sm font-bold uppercase tracking-wide text-[#050505] transition-colors hover:bg-[#16A34A] whitespace-nowrap"
            >
              <Download className="h-4 w-4" />
              <span>Download APK</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 text-sm font-semibold text-white transition-colors hover:bg-white/15 whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#22C55E]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Installation Walkthrough & TV Capabilities */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#14171B] p-6 sm:p-8">
          <div>
            <div className="flex items-center gap-2.5">
              <Tv className="h-5 w-5 text-[#22C55E]" />
              <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                How to Install on Android TV
              </h2>
            </div>

            <ol className="mt-6 space-y-5">
              <li className="border-b border-white/[0.06] pb-4">
                <p className="text-sm font-semibold text-white">
                  01. Build the APK via GitHub Actions
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#9CA3AF]">
                  Push this project to GitHub. The included workflow builds{' '}
                  <span className="text-[#D1D5DB]">FlixStream-TV.apk</span>{' '}
                  automatically under Releases. Enter your GitHub username on the left to link it to the QR code.
                </p>
              </li>

              <li className="border-b border-white/[0.06] pb-4">
                <p className="text-sm font-semibold text-white">
                  02. Scan QR Code on Your Phone
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#9CA3AF]">
                  Point your phone camera at the QR code (or open this page on mobile and tap{' '}
                  <span className="text-[#D1D5DB]">Download APK</span>) to save{' '}
                  <span className="text-[#D1D5DB]">FlixStream-TV.apk</span> to your phone.
                </p>
              </li>

              <li className="border-b border-white/[0.06] pb-4">
                <p className="text-sm font-semibold text-white">
                  03. Transfer to Your Android TV / Google TV
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#9CA3AF]">
                  Install <span className="text-[#D1D5DB]">Send Files to TV</span> on both your phone and TV (same Wi-Fi) to send the APK, or enter the APK link directly in the <span className="text-[#D1D5DB]">Downloader</span> app on your TV.
                </p>
              </li>

              <li>
                <p className="text-sm font-semibold text-white">
                  04. Allow &amp; Launch from TV Home Screen
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#9CA3AF]">
                  Enable unknown-source installation for your file transfer app in{' '}
                  <span className="text-[#D1D5DB]">Settings → Apps → Security &amp; restrictions</span>, install the APK, and open FlixStream from your Android TV launcher.
                </p>
              </li>
            </ol>
          </div>

          <div className="mt-8 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Leanback TV UI</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
                Configured for 16:9 TV screens with a 320×180 launcher banner.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">D-Pad Remote Control</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
                Up, Down, Left, Right, OK, and Back work across cards and menus.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Popup Ad Blocking</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
                Blocks external popup tabs and redirects natively during playback.
              </p>
            </div>
          </div>

          {sourceMode === 'github' && ghOwner.trim() && (
            <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-4 text-xs text-[#9CA3AF]">
              <span>Looking for your GitHub Releases page?</span>
              <a
                href={`https://github.com/${encodeURIComponent(ghOwner.trim())}/${encodeURIComponent(ghRepo.trim() || 'flixstream-tv')}/releases`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#22C55E] hover:underline"
              >
                <span>Open Releases</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
