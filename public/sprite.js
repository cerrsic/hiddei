// Canvas sprite drawing shared by roster cards, shop preview and the game.
// `look` = { skin, hair, outfit, accent, hairStyle, outfitStyle, gender } (resolved colors).

function rr(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + amount * 255)));
  r = f(r); g = f(g); b = f(b);
  return `rgb(${r},${g},${b})`;
}

// Draws a character centered at (x, y); at scale 1 it is ~44 wide and ~78 tall.
export function drawCharacter(ctx, x, y, scale, look, opts = {}) {
  const t = opts.time || 0;
  const moving = opts.moving ? 1 : 0;
  const facing = opts.facing === -1 ? -1 : 1;
  const bob = Math.sin(t * 9) * 1.6 * moving;
  const legSwing = Math.sin(t * 12) * 5 * moving;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale * facing, scale);

  // ground shadow (unflipped by using absolute scale)
  ctx.save();
  ctx.scale(facing, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 40, 17, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const skin = look.skin;
  const hair = look.hair;
  const outfit = look.outfit;
  const outfitDark = shade(outfit, -0.2);
  const accent = look.accent || '#ffd166';
  const girl = look.gender === 'girl';
  const outfitStyle = look.outfitStyle;

  // Legs
  ctx.fillStyle = outfitStyle === 'dress' || outfitStyle === 'skirt' ? skin : outfitDark;
  if (girl) {
    rr(ctx, -8 + legSwing, 12, 6, 22, 3); ctx.fill();
    rr(ctx, 2 - legSwing, 12, 6, 22, 3); ctx.fill();
  } else {
    rr(ctx, -9 + legSwing, 12, 7.5, 23, 3.2); ctx.fill();
    rr(ctx, 1.5 - legSwing, 12, 7.5, 23, 3.2); ctx.fill();
  }
  // Shoes
  ctx.fillStyle = '#20233a';
  rr(ctx, -10 + legSwing, 31, 9, 7, 3.5); ctx.fill();
  rr(ctx, 1 - legSwing, 31, 9, 7, 3.5); ctx.fill();

  // Outfit body + lower garment
  ctx.fillStyle = outfit;
  rr(ctx, -11, -8, 22, 22, 8); ctx.fill();
  if (outfitStyle === 'dress' || outfitStyle === 'skirt') {
    ctx.beginPath();
    ctx.moveTo(-11, 8);
    ctx.lineTo(11, 8);
    ctx.lineTo(16, 27);
    ctx.quadraticCurveTo(0, 31, -16, 27);
    ctx.closePath();
    ctx.fill();
  } else if (outfitStyle === 'tunic' || outfitStyle === 'hoodie' || outfitStyle === 'jacket' || outfitStyle === 'varsity') {
    rr(ctx, -11.5, 6, 23, 12, 4); ctx.fill();
  }

  // Accent trim / collar detail
  ctx.fillStyle = accent;
  if (outfitStyle === 'varsity' || outfitStyle === 'jacket') {
    rr(ctx, -2.2, -8, 4.4, 14, 2); ctx.fill();
  } else if (outfitStyle === 'hoodie') {
    rr(ctx, -8, 8, 16, 3.2, 1.6); ctx.fill();
  } else if (outfitStyle === 'dress' || outfitStyle === 'skirt') {
    rr(ctx, -13, 22, 26, 3, 1.5); ctx.fill();
  } else {
    rr(ctx, -10, -8, 20, 3, 1.5); ctx.fill();
  }

  // Arms
  const armSwing = Math.sin(t * 11 + Math.PI) * 4 * moving;
  ctx.fillStyle = outfit;
  rr(ctx, -15.5, -5 + armSwing, 6, 19, 3); ctx.fill();
  rr(ctx, 9.5, -5 - armSwing, 6, 19, 3); ctx.fill();
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(-12.5, 14.5 + armSwing, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(12.5, 14.5 - armSwing, 3.4, 0, Math.PI * 2); ctx.fill();

  // Neck + head
  ctx.fillStyle = skin;
  rr(ctx, -3.2, -12, 6.4, 8, 2); ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -22, 12.5, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = hair;
  const hs = look.hairStyle;
  if (hs === 'long') {
    ctx.beginPath();
    ctx.arc(0, -24, 13.2, Math.PI, Math.PI * 2);
    ctx.fill();
    rr(ctx, -13.2, -24, 6, 27, 3); ctx.fill();
    rr(ctx, 7.2, -24, 6, 27, 3); ctx.fill();
  } else if (hs === 'bob') {
    ctx.beginPath();
    ctx.arc(0, -24, 13.6, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
    rr(ctx, -13.6, -25, 27, 12, 5); ctx.fill();
  } else if (hs === 'ponytail') {
    ctx.beginPath();
    ctx.arc(0, -24, 13.2, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-14, -16, 5.5, 11, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (hs === 'bun') {
    ctx.beginPath();
    ctx.arc(0, -24, 13.2, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -38, 6.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (hs === 'braids') {
    ctx.beginPath();
    ctx.arc(0, -24, 13.2, Math.PI, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(-11, -19 + i * 6, 3.4, 3.6, 0, 0, Math.PI * 2);
      ctx.ellipse(11, -19 + i * 6, 3.4, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (hs === 'waves') {
    ctx.beginPath();
    ctx.arc(0, -24, 13.4, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-10, -14, 5.5, 10, 0.25, 0, Math.PI * 2);
    ctx.ellipse(10, -14, 5.5, 10, -0.25, 0, Math.PI * 2);
    ctx.fill();
  } else if (hs === 'curly') {
    ctx.beginPath();
    ctx.arc(0, -29, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath(); ctx.arc(-8, -31, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(8, -31, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -36, 5.5, 0, Math.PI * 2); ctx.fill();
  } else if (hs === 'mohawk') {
    ctx.beginPath();
    ctx.ellipse(0, -36, 4.6, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    rr(ctx, -10, -30, 20, 5, 2); ctx.fill();
  } else if (hs === 'fade') {
    ctx.beginPath();
    ctx.arc(0, -24, 13, Math.PI * 1.02, Math.PI * 1.98);
    ctx.fill();
  } else if (hs === 'buzz') {
    ctx.beginPath();
    ctx.arc(0, -24, 12.8, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
  } else if (hs === 'sidepart') {
    ctx.beginPath();
    ctx.arc(0, -24, 13.3, Math.PI, Math.PI * 2);
    ctx.fill();
    rr(ctx, 1, -32, 13, 6, 3); ctx.fill();
  } else {
    // short
    ctx.beginPath();
    ctx.arc(0, -24, 13, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  // Face
  ctx.fillStyle = '#1a1c2e';
  ctx.beginPath();
  ctx.arc(-4.2, -21, 1.7, 0, Math.PI * 2);
  ctx.arc(4.2, -21, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(26, 28, 46, 0.75)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, -17, 3.2, 0.2, Math.PI - 0.2);
  ctx.stroke();

  // Cheek highlight
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.arc(-5, -29, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
