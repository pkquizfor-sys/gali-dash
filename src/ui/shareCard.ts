import { MODE_CONFIGS } from '../core/rushEngine';
import type { RunSummary } from '../core/types';

export function getRankTitle(score: number): { label: string; color: string } {
  if (score >= 4500) return { label: 'GALI LEGEND', color: '#facc15' };
  if (score >= 2800) return { label: 'CHAI RACER', color: '#fb923c' };
  if (score >= 1400) return { label: 'HORN MASTER', color: '#5eead4' };
  if (score >= 500) return { label: 'MARKET RIDER', color: '#93c5fd' };
  return { label: 'ROOKIE SCOOTY', color: '#cbd5e1' };
}

export function buildShareText(summary: RunSummary): string {
  const modeLabel = MODE_CONFIGS[summary.mode].label;
  const rank = getRankTitle(summary.score).label;
  const badge = summary.isNewBest ? ' 🏆 NEW BEST!' : '';
  return [
    `🛵 Gali Dash (${modeLabel}) — ${rank}${badge}`,
    `Score: ${summary.score.toLocaleString()} | Max Streak: ${summary.maxCombo}x`,
    `Clean: ${summary.cleanCalls} • Near Miss: ${summary.nearMisses} • Bumps: ${summary.misses}`,
    `Distance: ${summary.distanceMeters}m — Think you can dodge the chai cart?`,
  ].join('\n');
}

export async function renderShareCardBlob(summary: RunSummary): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 440;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const rank = getRankTitle(summary.score);

  // Sunlit Indian street-poster diagonal stripe backdrop
  const grad = ctx.createLinearGradient(0, 0, 760, 440);
  grad.addColorStop(0, '#f97316');
  grad.addColorStop(0.5, '#facc15');
  grad.addColorStop(1, '#0e8f8b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 760, 440);

  // Subtle decorative awning diagonal bands
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  for (let x = -120; x < 900; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 42, 0);
    ctx.lineTo(x - 100, 440);
    ctx.lineTo(x - 142, 440);
    ctx.closePath();
    ctx.fill();
  }

  // Offset street-poster shadow & ink card
  ctx.fillStyle = '#090a14';
  ctx.beginPath();
  ctx.roundRect(38, 38, 696, 376, 26);
  ctx.fill();

  ctx.fillStyle = '#17192d';
  ctx.strokeStyle = '#fff8eb';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(28, 28, 696, 376, 26);
  ctx.fill();
  ctx.stroke();

  // Brand emblem
  ctx.fillStyle = '#facc15';
  ctx.font = '900 48px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText('GALI ', 64, 98);
  const galiW = ctx.measureText('GALI ').width;
  ctx.fillStyle = '#fb923c';
  ctx.fillText('DASH', 64 + galiW, 98);

  ctx.fillStyle = '#5eead4';
  ctx.font = '800 18px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText(`${MODE_CONFIGS[summary.mode].label.toUpperCase()} MODE • ${rank.label}`, 66, 130);

  if (summary.isNewBest) {
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.roundRect(516, 62, 172, 44, 14);
    ctx.fill();
    ctx.fillStyle = '#fff8eb';
    ctx.font = '900 20px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NEW BEST!', 602, 91);
    ctx.textAlign = 'left';
  }

  // Score hero
  ctx.fillStyle = '#fff8eb';
  ctx.font = '900 92px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText(summary.score.toLocaleString(), 64, 240);
  ctx.fillStyle = '#facc15';
  ctx.font = '800 18px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText('TOTAL SCORE', 66, 268);

  // Stat tiles
  const stats = [
    ['CLEAN', String(summary.cleanCalls)],
    ['NEAR MISS', String(summary.nearMisses)],
    ['STREAK', `${summary.maxCombo}x`],
    ['DISTANCE', `${summary.distanceMeters}m`],
  ];
  stats.forEach(([label, val], idx) => {
    const x = 64 + idx * 158;
    ctx.fillStyle = 'rgba(255,248,235,0.09)';
    ctx.strokeStyle = 'rgba(255,248,235,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, 296, 144, 74, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.font = '900 30px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText(val, x + 16, 336);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '800 12px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText(label, x + 16, 356);
  });

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'));
}

export async function shareRunSummary(summary: RunSummary): Promise<'shared' | 'copied' | 'downloaded'> {
  const text = buildShareText(summary);
  const blob = await renderShareCardBlob(summary);

  if (navigator.share && blob) {
    const file = new File([blob], 'gali-dash-score.png', { type: 'image/png' });
    const canShareFiles = navigator.canShare?.({ files: [file] });
    try {
      await navigator.share(
        canShareFiles ? { title: 'Gali Dash', text, files: [file] } : { title: 'Gali Dash', text },
      );
      return 'shared';
    } catch {
      // Fall back to clipboard or download
    }
  }

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return 'copied';
    }
  } catch {
    // Fall back to PNG download
  }

  if (blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gali-dash-score.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  return 'downloaded';
}
