(() => {
const JSPDF = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
const ext = window.NH_IMG_EXT || 'webp';
const SRC = f => window.NH_SRC ? window.NH_SRC(f) : 'img/' + f + '.' + ext;
const ROOMS = [
  ['Entrance & Foyer', ['entry', 'entry2']],
  ['Living Room', ['living1', 'living2', 'living3']],
  ['Dining & Pooja', ['dining', 'pooja']],
  ['Kitchen', ['kitchen1', 'kitchen2']],
  ['Bedroom 1', ['bedA1', 'bed1', 'bedA2', 'bed2']],
  ['Bedroom 2', ['bedB1', 'bed3', 'bed4']],
  ['Bedroom 3', ['bedC1', 'bed5', 'bedC2', 'bedC3']],
  ['Bathrooms', ['bath4', 'bath1', 'bath2', 'bath3', 'bath5', 'bath6']],
  ['Rooftop Terrace', ['terrace1', 'terrace2', 'terrace3', 'terrace4']]
];
const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
const img = src => new Promise(ok => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); ok({ d: c.toDataURL('image/jpeg', .9), w: c.width, h: c.height }); }; i.onerror = () => ok(null); i.src = src; });
const fit = (im, bw, bh) => { const r = Math.min(bw / im.w, bh / im.h); return [im.w * r, im.h * r]; };
let busy = false;
window.nhBrochure = async function () {
  if (busy) return; busy = true;
  const note = document.createElement('div'); note.className = 'nh-bro-note'; note.textContent = 'Preparing your brochure…'; document.body.appendChild(note);
  try {
    if (!window.jspdf) await load(JSPDF);
    const { jsPDF } = window.jspdf, doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const W = 297, H = 210, wood = [138, 90, 52], ink = [47, 33, 22], cream = [250, 245, 236];
    const head = t => { doc.setFillColor(...cream); doc.rect(0, 0, W, H, 'F'); doc.setTextColor(...wood); doc.setFont('times', 'bold'); doc.setFontSize(9); doc.text('NAKSHATRA HOMES', 14, 12); doc.setTextColor(...ink); doc.setFontSize(20); doc.text(t, 14, 24); doc.setDrawColor(...wood); doc.setLineWidth(.6); doc.line(14, 28, 34, 28); };
    const foot = n => { doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(120, 100, 80); doc.text("Artist's impressions for representation only. Specifications and prices subject to change.  |  +91 99107 25986  |  nakshatrahomes.com", 14, H - 7); doc.text(String(n), W - 14, H - 7, { align: 'right' }); };
    let n = 1;
    const cover = await img('img/hero-wide.' + ext) || await img('img/hero-wide.avif');
    doc.setFillColor(29, 21, 15); doc.rect(0, 0, W, H, 'F');
    if (cover) { const [w, h] = fit(cover, W, H); doc.addImage(cover.d, 'JPEG', (W - w) / 2, (H - h) / 2, w, h); }
    doc.setFillColor(250, 245, 236); doc.roundedRect(14, 120, 120, 70, 3, 3, 'F');
    doc.setTextColor(...wood); doc.setFont('times', 'bold'); doc.setFontSize(26); doc.text('NAKSHATRA HOMES', 22, 140);
    doc.setTextColor(...ink); doc.setFont('helvetica', 'normal'); doc.setFontSize(12); doc.text('Premium 3 BHK residences', 22, 150);
    doc.setFontSize(9.5); doc.text(['Two homes per floor  ·  60 ft front road', 'Landscaped rooftop with pergola lounge', 'Interior brochure'], 22, 162);
    doc.addPage(); head('The homes'); n++;
    const specs = [['Configuration', '3 BHK, 2 homes per floor (mirror layout)'], ['Bedrooms', '3, each with a wardrobe'], ['Bathrooms', '3'], ['Living', 'Drawing-cum-dining room'], ['Kitchen', 'Modular kitchen with fridge niche, utility console'], ['Balcony', 'Front balcony with glass railing'], ['Lift', '1 passenger lift (5\'-2" x 5\'-3")'], ['Parking', 'Stilt parking'], ['Front road', '60 ft wide'], ['Plot frontage', '41\'-5½"'], ['Rooftop', 'Pergola lounge, rooftop garden, kids\' play zone, sunset deck'], ['Interiors', 'Marble-look tiles, fluted wood panelling, designer bathrooms']];
    doc.setFontSize(10.5); let y = 40;
    specs.forEach(([a, b]) => { doc.setFont('helvetica', 'bold'); doc.setTextColor(...ink); doc.text(a, 14, y); doc.setFont('helvetica', 'normal'); doc.setTextColor(90, 75, 60); doc.text(b, 62, y); doc.setDrawColor(227, 212, 189); doc.setLineWidth(.2); doc.line(14, y + 3, 150, y + 3); y += 11; });
    const fp = await img('img/floorplan.' + ext);
    if (fp) { const [w, h] = fit(fp, 125, 150); doc.addImage(fp.d, 'JPEG', 160 + (125 - w) / 2, 36, w, h); doc.setFontSize(8.5); doc.setTextColor(120, 100, 80); doc.text('Typical floor plan', 160, 36 + h + 6); }
    foot(n);
    for (const [room, files] of ROOMS) {
      for (let k = 0; k < files.length; k += 4) {
        const set = (await Promise.all(files.slice(k, k + 4).map(f => img(SRC(f))))).filter(Boolean);
        if (!set.length) continue;
        doc.addPage(); n++; head(room + (k ? ' (contd.)' : ''));
        const cells = set.length === 1 ? [[14, 34, 269, 160]] : set.length === 2 ? [[14, 34, 132, 160], [151, 34, 132, 160]] : [[14, 34, 132, 78], [151, 34, 132, 78], [14, 116, 132, 78], [151, 116, 132, 78]];
        set.forEach((im, i) => { const [x, yy, bw, bh] = cells[i]; const [w, h] = fit(im, bw, bh); doc.addImage(im.d, 'JPEG', x + (bw - w) / 2, yy + (bh - h) / 2, w, h); });
        foot(n);
      }
    }
    doc.addPage(); n++; doc.setFillColor(...wood); doc.rect(0, 0, W, H, 'F');
    doc.setTextColor(255, 255, 255); doc.setFont('times', 'bold'); doc.setFontSize(28); doc.text('Book your site visit', W / 2, 80, { align: 'center' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(13); doc.text('Call / WhatsApp: +91 99107 25986', W / 2, 100, { align: 'center' });
    doc.text('Email: nakshatrahomes01@gmail.com', W / 2, 112, { align: 'center' });
    doc.setFontSize(11); doc.text('Plot No. 2, Mandi, Main Delhi-Gurugram Road, New Delhi', W / 2, 124, { align: 'center' });
    doc.text('Opposite Lingaya\'s Lalita Devi Institute of Management & Sciences', W / 2, 131, { align: 'center' });
    doc.text('nakshatrahomes.com', W / 2, 141, { align: 'center' });
    doc.setFontSize(8.5); doc.text('Images are artist\'s impressions. This brochure is not an offer or contract.', W / 2, 190, { align: 'center' });
    doc.save('Nakshatra-Homes-Brochure.pdf');
    note.textContent = 'Brochure downloaded ✓';
  } catch (e) {
    note.textContent = 'Could not build the brochure. Please WhatsApp us for the PDF.';
  } finally { busy = false; setTimeout(() => note.remove(), 3500); }
};
})();
