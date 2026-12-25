import { MODE_CONFIGS } from '../core/rushEngine';
import type { RunSummary } from '../core/types';

export function buildShareText(summary: RunSummary): string {
  const modeLabel = MODE_CONFIGS[summary.mode].label;
  const badge = summary.isNewBest ? ' 🏆 NEW BEST!' : '';
  return [
    `🛵 Gali Dash (${modeLabel})${badge}`,
    `Score: ${summary.score.toLocaleString()} | Best Streak: ${summary.maxCombo}x`,
    `Clean Calls: ${summary.cleanCalls} • Near Misses: ${summary.nearMisses} • Bumps: ${summary.misses}`,
    `Distance: ${summary.distanceMeters}m — Think you can dodge the chai cart?`,
  ].join('\n');
}

export async function renderShareCardBlob(summary: RunSummary): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Vibrant sunlit gradient background
  const grad = ctx.createLinearGradient(0, 0, 720, 420);
  grad.addColorStop(0, '#ff9f43');
  grad.addColorStop(0.55, '#feca57');
  grad.addColorStop(1, '#0d9488');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 720, 420);

  // Dark inner card
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.beginPath();
  ctx.roundRect(28, 28, 664, 364, 24);
  ctx.fill();

  // Header
  ctx.fillStyle = '#fde047';
  ctx.font = '900 44px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText('GALI DASH', 64, 96);

  ctx.fillStyle = '#5eead4';
  ctx.font = '700 22px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText(`${MODE_CONFIGS[summary.mode].label.toUpperCase()} MODE`, 64, 130);

  if (summary.isNewBest) {
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.roundRect(480, 62, 176, 44, 22);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 20px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NEW BEST!', 568, 91);
    ctx.textAlign = 'left';
  }

  // Score hero
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 84px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText(summary.score.toLocaleString(), 64, 232);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 20px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText('TOTAL SCORE', 66, 260);

  // Stat chips
  const stats = [
    ['CLEAN', String(summary.cleanCalls)],
    ['NEAR MISS', String(summary.nearMisses)],
    ['STREAK', `${summary.maxCombo}x`],
    ['DISTANCE', `${summary.distanceMeters}m`],
  ];
  stats.forEach(([label, val], idx) => {
    const x = 64 + idx * 152;
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.beginPath();
    ctx.roundRect(x, 292, 136, 70, 14);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.font = '900 28px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText(val, x + 16, 330);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 13px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText(label, x + 16, 350);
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
