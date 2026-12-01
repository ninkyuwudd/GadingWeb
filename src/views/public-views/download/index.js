import { Link } from 'react-router-dom';
import React, { useState, useEffect, useRef } from 'react';

import { ANDROID_APK_FILE, IOS_MANIFEST_FILE } from 'configs/AppConfig';

import './download.css';

const PAGE_TITLE = 'Unduh aplikasi pelanggan | Gading Murni Service Support';
const PAGE_DESCRIPTION =
  'Ajukan servis mesin, kirim foto kendala, dan pantau teknisi Gading Murni langsung dari ponsel. Gratis diunduh.';

const NAV_LINKS = [
  { href: '#fitur', label: 'Fitur' },
  { href: '#cara-kerja', label: 'Cara kerja' },
  { href: '#faq', label: 'Pertanyaan' },
];

const TAGLINE =
  'Saat mesin berhenti, cukup buka aplikasinya. Sisanya biar tim Gading Murni yang urus.';

const OLD_WAY = [
  'Menelepon admin dan menjelaskan kendala berulang kali',
  'Foto kerusakan tercecer di berbagai percakapan chat',
  'Tidak tahu kapan teknisi akan datang',
  'Riwayat perbaikan ikut hilang saat staf berganti',
];

const NEW_WAY = [
  'Kendala dan foto langsung masuk ke tim servis',
  'Status booking bisa dicek kapan saja',
  'Teknisi yang ditugaskan terlihat jelas',
  'Riwayat setiap mesin tersimpan rapi',
];

const BENEFITS = [
  {
    icon: 'calendar',
    title: 'Booking kapan saja',
    text: 'Ajukan perbaikan di malam hari atau akhir pekan tanpa menunggu jam kerja untuk menelepon.',
  },
  {
    icon: 'camera',
    title: 'Foto kendala terkirim utuh',
    text: 'Lampirkan foto mesin saat booking supaya teknisi memahami masalahnya sebelum datang.',
  },
  {
    icon: 'pin',
    title: 'Pantau teknisi dan status',
    text: 'Dapat notifikasi saat booking diterima, teknisi ditugaskan, dan pekerjaan selesai.',
  },
  {
    icon: 'history',
    title: 'Riwayat servis per mesin',
    text: 'Setiap perbaikan tercatat pada mesinnya, lengkap dengan teknisi dan tanggal selesai.',
  },
];

const STEPS = [
  {
    title: 'Unduh dan daftar',
    text: 'Pasang aplikasi, lalu daftar dengan email dan nomor ponsel. Jika akun Anda dibuat oleh admin, kata sandi awal dikirim ke email Anda.',
  },
  {
    title: 'Ajukan booking',
    text: 'Pilih mesin yang bermasalah, tuliskan kendalanya, lalu lampirkan foto.',
  },
  {
    title: 'Pantau sampai selesai',
    text: 'Ikuti status perbaikan dari ponsel dan beri ulasan setelah pekerjaan selesai.',
  },
];

const FAQS = [
  {
    q: 'Apakah aplikasinya berbayar?',
    a: 'Tidak. Aplikasi gratis diunduh. Biaya servis mengikuti pekerjaan yang dilakukan dan rinciannya tampil di detail booking.',
  },
  {
    q: 'Akun saya dibuat oleh admin. Bagaimana cara masuk?',
    a: 'Kata sandi awal dikirim ke email yang didaftarkan admin. Setelah masuk pertama kali, segera ganti kata sandi tersebut.',
  },
  {
    q: 'Saya lupa kata sandi. Apa yang harus dilakukan?',
    a: 'Pilih lupa kata sandi di halaman masuk, lalu minta kode verifikasi lewat email atau WhatsApp.',
  },
  {
    q: 'Bisakah satu akun dipakai untuk beberapa mesin?',
    a: 'Bisa. Tambahkan setiap mesin ke akun Anda, lalu pilih mesin yang bermasalah saat membuat booking.',
  },
  {
    q: 'Bisakah booking dibatalkan?',
    a: 'Bisa. Buka detail booking di aplikasi, lalu pilih batalkan.',
  },
  {
    q: 'Bagaimana saya tahu teknisi sudah ditugaskan?',
    a: 'Anda menerima notifikasi setiap kali status booking berubah. Status terbaru juga selalu tampil di detail booking.',
  },
  {
    q: 'Bagaimana cara memasang aplikasi di Android?',
    a: 'Tekan tombol unduh untuk Android, lalu buka file yang sudah terunduh. Jika ponsel menampilkan peringatan, izinkan pemasangan dari browser yang Anda pakai, lalu pilih pasang.',
  },
  {
    q: 'Perangkat apa saja yang didukung?',
    a: 'Ponsel Android dan iPhone. Untuk iPhone, buka halaman ini lewat Safari.',
  },
  {
    q: 'Bagaimana cara memasang aplikasi di iPhone?',
    a: 'Buka halaman ini di Safari, tekan tombol unduh untuk iPhone, lalu pilih pasang. Jika aplikasi belum bisa dibuka, masuk ke Pengaturan, Umum, VPN dan Manajemen Perangkat, lalu percayai pengembang Gading Murni.',
  },
];

const ICON_PATHS = {
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  close: <path d="M7 7l10 10M17 7L7 17" />,
  play: <path d="M8 5.5v13l10.5-6.5L8 5.5z" />,
  download: <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />,
  history: (
    <>
      <circle r="8" cx="12" cy="12" />
      <path d="M12 8v4l3 2" />
    </>
  ),
  phone: (
    <>
      <rect x="7" y="3" rx="2" width="10" height="18" />
      <path d="M11 18h2" />
    </>
  ),
  camera: (
    <>
      <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
      <circle r="3.5" cx="12" cy="13" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
      <circle r="2.5" cx="12" cy="10" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5" rx="2" width="16" height="15" />
      <path d="M8 3v4M16 3v4M4 10h16" />
    </>
  ),
};

const Icon = ({ name, size = 20 }) => (
  <svg
    fill="none"
    width={size}
    height={size}
    strokeWidth="1.6"
    aria-hidden="true"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {ICON_PATHS[name]}
  </svg>
);

const StoreButton = ({
  url,
  icon,
  store,
  label,
  download = false,
  variant = 'primary',
}) => {
  if (!url) {
    return (
      <span
        aria-disabled="true"
        className={`dl-store dl-store--${variant} is-disabled`}
      >
        <Icon name={icon} />
        <span>{store}</span>
        <span className="dl-store__soon">Segera hadir</span>
      </span>
    );
  }

  // File APK diunduh langsung dari server ini, tanpa pindah halaman
  if (download) {
    return (
      <a
        href={url}
        download
        className={`dl-store dl-store--${variant}`}
      >
        <Icon name="download" />
        <span>{label}</span>
      </a>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`dl-store dl-store--${variant}`}
    >
      <Icon name={icon} />
      <span>{label}</span>
    </a>
  );
};

// iPhone tidak bisa memasang file IPA langsung. Safari membaca manifest.plist
// lewat tautan itms-services, lalu menawarkan pemasangan aplikasi.
const getIosInstallUrl = () => {
  if (typeof window === 'undefined') return '';
  const manifestUrl = `${window.location.origin}${IOS_MANIFEST_FILE}`;
  return `itms-services://?action=download-manifest&url=${encodeURIComponent(
    manifestUrl
  )}`;
};

const StoreButtons = () => (
  <div className="dl-store-row">
    <StoreButton
      download
      icon="download"
      store="Android"
      url={ANDROID_APK_FILE}
      label="Unduh untuk Android"
    />
    <StoreButton
      icon="phone"
      store="iPhone"
      url={getIosInstallUrl()}
      variant="secondary"
      label="Unduh untuk iPhone"
    />
  </div>
);

const PhoneMockup = () => (
  <div aria-hidden="true" className="dl-phone">
    <div className="dl-phone__screen">
      <div className="dl-phone__bar">
        <span className="caption-3">09.41</span>
        <span className="dl-phone__notch" />
        <span className="caption-3">4G</span>
      </div>

      <p className="title-2 dl-phone__title">Booking saya</p>

      <div className="dl-phone__card">
        <div className="dl-phone__row">
          <span className="title-4">Trotec GS 1000</span>
          <span className="dl-pill caption-3">Dikerjakan</span>
        </div>
        <span className="caption-5 dl-muted">#GM24120187 · Cabang Kuningan</span>
      </div>

      <ol className="dl-phone__timeline">
        <li className="is-done">
          <span className="dl-dot" />
          <span className="body-5">Booking diterima</span>
          <span className="caption-5 dl-muted">08.42</span>
        </li>
        <li className="is-done">
          <span className="dl-dot" />
          <span className="body-5">Teknisi ditugaskan</span>
          <span className="caption-5 dl-muted">09.15</span>
        </li>
        <li className="is-active">
          <span className="dl-dot" />
          <span className="body-4">Sedang dikerjakan</span>
          <span className="caption-5 dl-muted">10.03</span>
        </li>
        <li>
          <span className="dl-dot" />
          <span className="body-6 dl-muted">Selesai</span>
          <span className="caption-5 dl-muted">Menunggu</span>
        </li>
      </ol>

      <div className="dl-phone__tech">
        <span className="dl-phone__avatar title-5">RH</span>
        <div>
          <span className="title-5">Rudi Hartono</span>
          <span className="caption-5 dl-muted">Teknisi ditugaskan</span>
        </div>
      </div>
    </div>
  </div>
);

const TaglineReveal = ({ reducedMotion }) => {
  const sectionRef = useRef(null);
  const words = TAGLINE.split(' ');

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    const nodes = Array.from(section.querySelectorAll('.dl-word'));

    if (reducedMotion) {
      nodes.forEach((node) => node.classList.add('is-on'));
      return undefined;
    }

    let frame = null;
    const update = () => {
      frame = null;
      const triggerLine = window.innerHeight * 0.6;
      let remaining = 0;
      nodes.forEach((node) => {
        if (node.classList.contains('is-on')) return;
        if (node.getBoundingClientRect().top < triggerLine) {
          node.classList.add('is-on');
        } else {
          remaining += 1;
        }
      });
      if (remaining === 0) window.removeEventListener('scroll', onScroll);
    };
    const onScroll = () => {
      if (frame === null) frame = window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [reducedMotion]);

  return (
    <section ref={sectionRef} className="dl-section dl-tagline">
      <div className="dl-container">
        <p className="dl-tagline__text">
          {words.map((word, index) => (
            <span key={`${word}-${index}`} className="dl-word">
              {word}{' '}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
};

const usePrefersReducedMotion = () => {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches
  );

  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setReduced(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  return reduced;
};

const DownloadPage = () => {
  const rootRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  // Judul dan deskripsi halaman untuk mesin pencari dan tab browser
  useEffect(() => {
    const previousTitle = document.title;
    let meta = document.querySelector('meta[name="description"]');
    const previousDescription = meta?.getAttribute('content');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    document.title = PAGE_TITLE;
    meta.setAttribute('content', PAGE_DESCRIPTION);

    return () => {
      document.title = previousTitle;
      if (previousDescription) {
        meta.setAttribute('content', previousDescription);
      }
    };
  }, []);

  // Animasi muncul saat bagian halaman masuk ke layar, hanya sekali
  useEffect(() => {
    const nodes = rootRef.current?.querySelectorAll('.dl-reveal') ?? [];
    if (reducedMotion || !('IntersectionObserver' in window)) {
      nodes.forEach((node) => node.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -10% 0px' }
    );
    nodes.forEach((node) => observer.observe(node));

    return () => observer.disconnect();
  }, [reducedMotion]);

  // Kunci scroll dan dukung tombol Escape saat menu ponsel terbuka
  useEffect(() => {
    if (!menuOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div ref={rootRef} className="dl-page">
      <a href="#konten" className="dl-skip button-sm">
        Langsung ke konten
      </a>

      <header className="dl-nav-wrap">
        <nav aria-label="Navigasi utama" className="dl-nav">
          <a href="#top" className="dl-nav__logo">
            <img
              height="32"
              src="/img/logo.png"
              alt="Gading Murni Service Support"
            />
          </a>

          <ul className="dl-nav__links">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="title-4">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <a href="#unduh" className="dl-btn dl-btn--sm button-sm">
            Unduh aplikasi
          </a>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="dl-mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
            className={`dl-toggle ${menuOpen ? 'is-open' : ''}`}
          >
            <span />
            <span />
          </button>
        </nav>
      </header>

      <div
        id="dl-mobile-menu"
        aria-hidden={!menuOpen}
        className={`dl-menu ${menuOpen ? 'is-open' : ''}`}
      >
        <ul>
          {[...NAV_LINKS, { href: '#unduh', label: 'Unduh aplikasi' }].map(
            (link, index) => (
              <li
                key={link.href}
                style={{ transitionDelay: `${Math.min(index * 60, 400)}ms` }}
              >
                <a
                  href={link.href}
                  onClick={closeMenu}
                  className="heading-4"
                  tabIndex={menuOpen ? 0 : -1}
                >
                  {link.label}
                </a>
              </li>
            )
          )}
        </ul>
      </div>

      <main id="konten">
        <section id="top" className="dl-hero">
          <div className="dl-container dl-hero__grid">
            <div className="dl-hero__copy">
              <span className="dl-badge caption-3">
                Aplikasi pelanggan Gading Murni
              </span>
              <h1 className="heading-1 dl-hero__title">
                Servis mesin,
                <br className="dl-br" /> cukup dari ponsel
              </h1>
              <p className="dl-hero__sub">
                Kirim kendala beserta foto mesin, lalu pantau status perbaikan
                dan teknisi yang ditugaskan sampai pekerjaan selesai.
              </p>

              <div id="unduh" className="dl-hero__cta">
                <StoreButtons />
              </div>

              <ul className="dl-proof">
                <li className="caption-1">
                  <Icon size={16} name="check" /> Gratis diunduh
                </li>
                <li className="caption-1">
                  <Icon size={16} name="check" /> Notifikasi setiap status
                  berubah
                </li>
                <li className="caption-1">
                  <Icon size={16} name="check" /> Riwayat servis per mesin
                </li>
              </ul>
            </div>

            <div className="dl-hero__visual">
              <PhoneMockup />
            </div>
          </div>
        </section>

        <section className="dl-section dl-section--surface">
          <div className="dl-container">
            <div className="dl-head dl-reveal">
              <h2 className="heading-3 dl-head__title">
                Tidak perlu lagi mengejar kabar perbaikan
              </h2>
              <p className="body-3 dl-muted">
                Semua informasi servis ada di satu tempat, bisa dibuka kapan
                saja oleh Anda dan tim Anda.
              </p>
            </div>

            <div className="dl-compare">
              <article className="dl-card dl-reveal">
                <h3 className="title-1">Cara lama</h3>
                <ul className="dl-list">
                  {OLD_WAY.map((item) => (
                    <li key={item} className="body-6 dl-muted">
                      <span className="dl-list__icon is-muted">
                        <Icon size={16} name="close" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
              <article className="dl-card dl-card--accent dl-reveal">
                <h3 className="title-1">Dengan aplikasi</h3>
                <ul className="dl-list">
                  {NEW_WAY.map((item) => (
                    <li key={item} className="body-5">
                      <span className="dl-list__icon">
                        <Icon size={16} name="check" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section id="fitur" className="dl-section">
          <div className="dl-container">
            <div className="dl-head dl-reveal">
              <h2 className="heading-3 dl-head__title">
                Yang Anda dapatkan di aplikasi
              </h2>
            </div>
            <div className="dl-benefits">
              {BENEFITS.map((benefit) => (
                <article key={benefit.title} className="dl-card dl-reveal">
                  <span className="dl-icon-tile">
                    <Icon size={24} name={benefit.icon} />
                  </span>
                  <h3 className="title-2">{benefit.title}</h3>
                  <p className="body-6 dl-muted">{benefit.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <TaglineReveal reducedMotion={reducedMotion} />

        <section id="cara-kerja" className="dl-section dl-section--surface">
          <div className="dl-container">
            <div className="dl-head dl-reveal">
              <h2 className="heading-3 dl-head__title">
                Tiga langkah sampai mesin kembali jalan
              </h2>
            </div>
            <ol className="dl-steps">
              {STEPS.map((step, index) => (
                <li key={step.title} className="dl-card dl-reveal">
                  <span className="dl-step__num title-3">{index + 1}</span>
                  <h3 className="title-2">{step.title}</h3>
                  <p className="body-6 dl-muted">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="faq" className="dl-section">
          <div className="dl-container dl-faq">
            <div className="dl-head dl-head--left dl-reveal">
              <h2 className="heading-3 dl-head__title">
                Pertanyaan yang sering diajukan
              </h2>
              <p className="body-3 dl-muted">
                Belum menemukan jawabannya? Hubungi admin cabang yang biasa
                melayani Anda.
              </p>
            </div>
            <div className="dl-faq__list dl-reveal">
              {FAQS.map((item) => (
                <details key={item.q} className="dl-faq__item">
                  <summary>
                    <span className="title-2">{item.q}</span>
                    <span className="dl-faq__icon">
                      <Icon name="plus" />
                    </span>
                  </summary>
                  <p className="body-3 dl-muted">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="dl-section">
          <div className="dl-container">
            <div className="dl-final dl-reveal">
              <h2 className="heading-3 dl-final__title">
                Ajukan servis berikutnya dari ponsel Anda
              </h2>
              <p className="body-3 dl-final__sub">
                Gratis diunduh. Daftar cukup dengan email dan nomor ponsel.
              </p>
              <StoreButtons />
            </div>
          </div>
        </section>
      </main>

      <footer className="dl-footer">
        <div className="dl-container dl-footer__inner">
          <img
            height="28"
            src="/img/logo.png"
            alt="Gading Murni Service Support"
          />
          <span className="caption-2 dl-muted">
            © {new Date().getFullYear()} Gading Murni Service Support
          </span>
          <Link to="/auth/login" className="caption-1 dl-footer__link">
            Masuk sebagai staf
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default DownloadPage;
