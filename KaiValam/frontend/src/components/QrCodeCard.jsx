import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, ExternalLink, QrCode } from 'lucide-react';

export function QrCodeCard({
  storeUrl,
  businessName,
  stallNumber,
  categories = [],
  onOpenStore,
  compact = false,
}) {
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    let active = true;
    const fullUrl = storeUrl.startsWith('http') ? storeUrl : `https://${storeUrl}`;
    QRCode.toDataURL(fullUrl, {
      width: 240,
      margin: 2,
      color: {
        dark: '#245B45',
        light: '#FFF8EB',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [storeUrl]);

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `${(businessName || 'kaivalam-store').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-qr.png`;
    link.click();
  };

  if (compact) {
    return (
      <div className="inline-flex flex-col items-center gap-2 p-3 rounded-2xl bg-[#FFF8EB] border border-[#E7AE43]/50">
        {qrDataUrl ? (
          <img src={qrDataUrl} alt={`QR code for ${businessName}`} className="w-28 h-28 rounded-xl" />
        ) : (
          <div className="w-28 h-28 rounded-xl bg-white flex items-center justify-center">
            <QrCode className="w-8 h-8 text-[#245B45]" />
          </div>
        )}
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={handleDownload}
            className="px-2.5 py-1 rounded-lg bg-white border border-[#245B45]/20 text-[11px] font-bold text-[#245B45] hover:bg-[#245B45] hover:text-white transition-colors cursor-pointer flex items-center gap-1"
          >
            <Download className="w-3 h-3" /> QR PNG
          </button>
          {onOpenStore && (
            <button
              type="button"
              onClick={onOpenStore}
              className="px-2.5 py-1 rounded-lg bg-[#245B45] text-white text-[11px] font-bold hover:bg-[#1A4433] cursor-pointer flex items-center gap-1"
            >
              <ExternalLink className="w-3 h-3" /> Open
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FFF8EB] border-2 border-[#245B45]/25 rounded-3xl p-6 text-center shadow-sm space-y-4">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#245B45] text-[#FFF8EB] text-[11px] font-bold uppercase tracking-wider">
        <QrCode className="w-3.5 h-3.5 text-[#E7AE43]" />
        KaiValam Digital Stall Card
      </div>

      <div>
        <h3 className="text-lg font-extrabold text-[#252525]">{businessName}</h3>
        {stallNumber && (
          <div className="text-xs font-bold text-[#8F6111] mt-0.5">
            Exhibition Stall: {stallNumber}
          </div>
        )}
      </div>

      <div className="mx-auto w-48 h-48 p-2 rounded-2xl bg-white border border-[#E7AE43]/50 shadow-xs flex items-center justify-center">
        {qrDataUrl ? (
          <img src={qrDataUrl} alt={`QR code for ${storeUrl}`} className="w-full h-full rounded-xl" />
        ) : (
          <QrCode className="w-12 h-12 text-[#245B45]/40" />
        )}
      </div>

      <div className="text-xs font-mono font-semibold text-[#245B45] bg-white px-3 py-1.5 rounded-xl border border-[#245B45]/15 truncate">
        {storeUrl}
      </div>

      {categories.length > 0 && (
        <div className="flex flex-wrap justify-center gap-1.5">
          {categories.map((cat) => (
            <span
              key={cat}
              className="px-2.5 py-0.5 rounded-full bg-white border border-[#245B45]/15 text-[11px] font-semibold text-[#252525]/80"
            >
              {cat}
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2 justify-center pt-1">
        <button
          type="button"
          onClick={handleDownload}
          className="px-4 py-2 rounded-xl bg-white border border-[#245B45]/25 hover:bg-[#245B45] hover:text-white text-[#245B45] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Download QR Code
        </button>
        {onOpenStore && (
          <button
            type="button"
            onClick={onOpenStore}
            className="px-4 py-2 rounded-xl bg-[#E7AE43] hover:bg-[#d89e32] text-[#252525] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Digital Store
          </button>
        )}
      </div>
    </div>
  );
}
