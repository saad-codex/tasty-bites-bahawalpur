'use client';

// app/menu/page.tsx
// Install: npm install html2canvas jspdf
// html2canvas: captures DOM as image
// jspdf: converts image to PDF

import { useRef, useState } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Product {
  id: string;
  title: string;
  price: number;
  description?: string;
  category?: string;
}

// ─── Mock data (replace with your Supabase fetch) ─────────────────────────────

interface MenuPageProps {
  products: Product[];
}
// ─── Download helpers ─────────────────────────────────────────────────────────
async function downloadAsImage(element: HTMLElement, filename: string) {
  const html2canvas = (await import('html2canvas')).default;
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#1a0a00',
    logging: false,
  });
  const link = document.createElement('a');
  link.download = `${filename}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

async function downloadAsPDF(element: HTMLElement, filename: string) {
  const html2canvas = (await import('html2canvas')).default;
  const { jsPDF } = await import('jspdf');

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#1a0a00',
    logging: false,
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
    unit: 'px',
    format: [canvas.width / 2, canvas.height / 2],
  });

  pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
  pdf.save(`${filename}.pdf`);
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function MenuPage({ products }: MenuPageProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [loadingPDF, setLoadingPDF] = useState(false);
  const [loadingImg, setLoadingImg] = useState(false);

  // Group products into pairs for two-column layout
  const pairs: [Product, Product | undefined][] = [];
  for (let i = 0; i < products.length; i += 2) {
    pairs.push([products[i], products[i + 1]]);
  }

  const handleDownloadImage = async () => {
    if (!menuRef.current) return;
    setLoadingImg(true);
    try {
      await downloadAsImage(menuRef.current, 'savoria-menu');
    } finally {
      setLoadingImg(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!menuRef.current) return;
    setLoadingPDF(true);
    try {
      await downloadAsPDF(menuRef.current, 'savoria-menu');
    } finally {
      setLoadingPDF(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,900;1,400;1,700&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=DM+Mono:wght@300;400&display=swap');

        :root {
          --ink:     #1a0a00;
          --parchment: #fdf6e3;
          --gold:    #c9902a;
          --gold-light: #e8b84b;
          --gold-dim: #8b6318;
          --cream:   #f5ead2;
          --rust:    #8b3a1a;
          --border:  rgba(201,144,42,0.35);
        }

        * { box-sizing: border-box; margin: 0; padding: 0; }

        body { background: var(--ink); font-family: 'DM Mono', monospace; }

        .page-wrapper {
          min-height: 100vh;
          background: var(--ink);
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 32px 16px 48px;
        }

        /* ── Action buttons (outside printable area) ── */
        .action-bar {
          display: flex;
          gap: 12px;
          margin-bottom: 28px;
          flex-wrap: wrap;
          justify-content: center;
        }

        .action-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 11px 24px;
          border-radius: 6px;
          font-family: 'DM Mono', monospace;
          font-size: 13px;
          font-weight: 400;
          letter-spacing: 0.08em;
          cursor: pointer;
          transition: all 0.2s;
          border: 1.5px solid;
          text-transform: uppercase;
        }

        .btn-pdf {
          background: var(--gold);
          border-color: var(--gold);
          color: var(--ink);
        }
        .btn-pdf:hover:not(:disabled) {
          background: var(--gold-light);
          border-color: var(--gold-light);
          transform: translateY(-1px);
          box-shadow: 0 4px 20px rgba(201,144,42,0.4);
        }

        .btn-img {
          background: transparent;
          border-color: var(--gold);
          color: var(--gold);
        }
        .btn-img:hover:not(:disabled) {
          background: rgba(201,144,42,0.1);
          transform: translateY(-1px);
          box-shadow: 0 4px 20px rgba(201,144,42,0.2);
        }

        .action-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
          transform: none;
        }

        .spinner {
          width: 14px; height: 14px;
          border: 2px solid currentColor;
          border-top-color: transparent;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* ── Printable menu card ── */
        .menu-card {
          width: 100%;
          max-width: 860px;
          background: var(--ink);
          position: relative;
          border: 1px solid var(--border);
          padding: 48px 40px 52px;
          overflow: hidden;
        }

        /* Corner ornaments */
        .menu-card::before,
        .menu-card::after {
          content: '';
          position: absolute;
          width: 60px; height: 60px;
          border-color: var(--gold-dim);
          border-style: solid;
          opacity: 0.5;
        }
        .menu-card::before { top: 16px; left: 16px; border-width: 1px 0 0 1px; }
        .menu-card::after  { bottom: 16px; right: 16px; border-width: 0 1px 1px 0; }

        
        .menu-card-bg {
          position: absolute;
          inset: 0;
          background-image:linear-gradient(135deg, rgba(201,144,42,0.05) 25%, transparent 25%), linear-gradient(225deg, rgba(201,144,42,0.05) 25%, transparent 25%), linear-gradient(45deg, rgba(201,144,42,0.05) 25%, transparent 25%), linear-gradient(315deg, rgba(201,144,42,0.05) 25%, transparent 25%);

          pointer-events: none;
        }

        .menu-inner { position: relative; z-index: 1; }

        /* ── Header ── */
        .header { text-align: center; margin-bottom: 36px; }

        .header-ornament {
          display: flex;
          align-items: center;
          gap: 12px;
          justify-content: center;
          margin-bottom: 20px;
        }
        .ornament-line {
          flex: 1;
          max-width: 140px;
          height: 1px;
          background: linear-gradient(to right, transparent, var(--gold-dim), var(--gold));
        }
        .ornament-line.right {
          background: linear-gradient(to left, transparent, var(--gold-dim), var(--gold));
        }
        .ornament-diamond {
          width: 8px; height: 8px;
          background: var(--gold);
          transform: rotate(45deg);
          flex-shrink: 0;
        }

        .restaurant-name {
          font-family: 'Playfair Display', serif;
          font-size: clamp(36px, 6vw, 58px);
          font-weight: 900;
          color: var(--parchment);
          letter-spacing: 0.06em;
          line-height: 1;
          margin-bottom: 6px;
        }
        .restaurant-name span { color: var(--gold); }

        .tagline {
          font-family: 'Cormorant Garamond', serif;
          font-size: 14px;
          font-style: italic;
          color: var(--gold-dim);
          letter-spacing: 0.2em;
          text-transform: uppercase;
          margin-bottom: 16px;
        }

        .contact-row {
          display: flex;
          justify-content: center;
          gap: 24px;
          flex-wrap: wrap;
        }
        .contact-item {
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          color: rgba(253,246,227,0.55);
          letter-spacing: 0.1em;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .contact-dot {
          width: 3px; height: 3px;
          border-radius: 50%;
          background: var(--gold);
          flex-shrink: 0;
        }

        /* ── Section label ── */
        .section-label {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 28px 0 14px;
        }
        .section-label-line {
          flex: 1;
          height: 1px;
          background: var(--border);
        }
        .section-label-text {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          color: var(--gold);
          letter-spacing: 0.3em;
          text-transform: uppercase;
        }

        /* ── Menu table ── */
        .menu-table-header {
          display: grid;
          grid-template-columns: 1fr 100px 1fr 100px;
          padding: 8px 14px;
          background: rgba(201,144,42,0.08);
          border: 1px solid var(--border);
          border-bottom: none;
        }
        .th {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          color: var(--gold);
          letter-spacing: 0.25em;
          text-transform: uppercase;
        }
        .th.right { text-align: right; }

        .menu-row {
          display: grid;
          grid-template-columns: 1fr 100px 1fr 100px;
          padding: 10px 14px;
          border: 1px solid var(--border);
          border-top: none;
          transition: background 0.15s;
          align-items: center;
        }
        .menu-row:hover { background: rgba(201,144,42,0.04); }
        .menu-row.alt { background: rgba(253,246,227,0.015); }

        .item-name {
          font-family: 'Cormorant Garamond', serif;
          font-size: 15px;
          font-weight: 600;
          color: var(--parchment);
          padding-right: 12px;
        }
        .item-price {
          font-family: 'DM Mono', monospace;
          font-size: 12px;
          color: var(--gold-light);
          text-align: right;
          white-space: nowrap;
          padding-right: 20px;
        }
        .item-divider {
          width: 1px;
          background: var(--border);
          height: 20px;
          margin: 0 4px;
          display: none; /* handled by grid gap */
        }

        /* vertical separator between columns */
        .menu-row > .item-name:nth-child(3),
        .menu-row > .item-price:nth-child(4) {
          border-left: 1px solid var(--border);
          padding-left: 16px;
        }
        .menu-table-header > .th:nth-child(3),
        .menu-table-header > .th:nth-child(4) {
          border-left: 1px solid var(--border);
          padding-left: 16px;
        }

        .item-empty {
          color: transparent;
          user-select: none;
        }

        /* ── Footer ── */
        .footer {
          margin-top: 36px;
          text-align: center;
        }
        .footer-text {
          font-family: 'Cormorant Garamond', serif;
          font-size: 13px;
          font-style: italic;
          color: rgba(253,246,227,0.3);
          letter-spacing: 0.1em;
        }
        .footer-gold {
          display: inline-block;
          width: 40px; height: 1px;
          background: var(--gold-dim);
          vertical-align: middle;
          margin: 0 12px;
        }
 
        @media (max-width: 600px) {
          .menu-card { padding: 32px 20px 36px; }
          .menu-table-header,
          .menu-row {
            grid-template-columns: 1fr 80px 1fr 80px;
          }
          .item-name { font-size: 13px; }
          .item-price { font-size: 11px; padding-right: 12px; }
        }
      `}</style>

      <div className="page-wrapper">

        {/* ── Action Buttons ── */}
        <div className="action-bar">
          <button
            className="action-btn btn-pdf"
            onClick={handleDownloadPDF}
            disabled={loadingPDF || loadingImg}
          >
            {loadingPDF
              ? <><div className="spinner" /> Generating PDF…</>
              : <>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14,2 14,8 20,8" />
                  <line x1="12" y1="18" x2="12" y2="12" />
                  <line x1="9" y1="15" x2="15" y2="15" />
                </svg>
                Download PDF
              </>
            }
          </button>

          <button
            className="action-btn btn-img"
            onClick={handleDownloadImage}
            disabled={loadingPDF || loadingImg}
          >
            {loadingImg
              ? <><div className="spinner" /> Capturing…</>
              : <>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21,15 16,10 5,21" />
                </svg>
                Download Image
              </>
            }
          </button>
        </div>

        {/* ── Printable Menu Card ── */}
        <div className="menu-card" ref={menuRef}>
          <div className="menu-card-bg" />

          <div className="menu-inner">

            {/* Header */}
            <div className="header">
              <div className="header-ornament">
                <div className="ornament-line" />
                <div className="ornament-diamond" />
                <div className="ornament-line right" />
              </div>

              <h1 className="restaurant-name fancy-title">
                Tasty<span>Bites</span> Bahawalpur
              </h1>
              <p className="tagline">Fine Dining &amp; Exquisite Cuisine</p>

              <div className="contact-row">
                <span className="contact-item">
                  <span className="contact-dot" />
                  📞 0348-1237074
                </span>
                <span className="contact-item">
                  <span className="contact-dot" />
                  💬 WhatsApp: 0348-1237074
                </span>
              </div>
            </div>

            {/* Section label */}
            <div className="section-label">
              <div className="section-label-line" />
              <span className="section-label-text">Our Menu</span>
              <div className="section-label-line" />
            </div>

            {/* Table header */}
            <div className="menu-table-header">
              <span className="th">Item</span>
              <span className="th right">Price</span>
              <span className="th">Item</span>
              <span className="th right">Price</span>
            </div>

            {/* Rows */}
            {pairs.map(([left, right], i) => (
              <div key={i} className={`menu-row${i % 2 === 1 ? ' alt' : ''}`}>
                <span className="item-name">{left.title}</span>
                <span className="item-price">Rs. {left.price}</span>
                <span className="item-name">{right ? right.title : <span className="item-empty">—</span>}</span>
                <span className="item-price">{right ? `Rs. ${right.price}` : ''}</span>
              </div>
            ))}

            {/* Footer */}
            <div className="footer">
              <p className="footer-text">
                <span className="footer-gold" />
                Thank you for dining with us
                <span className="footer-gold" />
              </p>
            </div>

          </div>
        </div>

      </div>
    </>
  );
}