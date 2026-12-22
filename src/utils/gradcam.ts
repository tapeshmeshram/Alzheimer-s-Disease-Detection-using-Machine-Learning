import { AlzheimerClass } from '../types';

/**
 * Draws an anatomically structured synthetic axial brain MRI slice on an HTML canvas
 * reflecting true volumetric differences between Alzheimer's stages.
 */
export function drawSyntheticMRI(
  canvas: HTMLCanvasElement,
  stage: AlzheimerClass,
  seed: number = 42
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;

  // Background
  ctx.fillStyle = '#0a0d14';
  ctx.fillRect(0, 0, w, h);

  const centerX = w / 2;
  const centerY = h / 2;

  // Skull outer boundary
  ctx.strokeStyle = '#3b4252';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(centerX, centerY, w * 0.42, h * 0.46, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Cerebral cortex parenchymal tissue
  const grad = ctx.createRadialGradient(centerX, centerY, 15, centerX, centerY, w * 0.4);
  grad.addColorStop(0, '#555e70');
  grad.addColorStop(0.5, '#78849b');
  grad.addColorStop(0.85, '#9aa5b8');
  grad.addColorStop(1, '#2e3440');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(centerX, centerY, w * 0.4, h * 0.44, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ventricles (dilate severely with progressive Alzheimer's stages)
  let ventricleScaleX = 14;
  let ventricleScaleY = 28;
  let sulcalWidth = 1.5;

  if (stage === 'Very_Mild_Demented') {
    ventricleScaleX = 20;
    ventricleScaleY = 36;
    sulcalWidth = 2.0;
  } else if (stage === 'Mild_Demented') {
    ventricleScaleX = 28;
    ventricleScaleY = 46;
    sulcalWidth = 3.0;
  } else if (stage === 'Moderate_Demented') {
    ventricleScaleX = 40;
    ventricleScaleY = 60;
    sulcalWidth = 4.5;
  }

  // Draw CSF fluid / Ventricular Horns (dark hypointense signal on T1)
  ctx.fillStyle = '#0f141c';
  // Left ventricle horn
  ctx.beginPath();
  ctx.ellipse(centerX - 16, centerY - 6, ventricleScaleX * 0.5, ventricleScaleY * 0.8, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Right ventricle horn
  ctx.beginPath();
  ctx.ellipse(centerX + 16, centerY - 6, ventricleScaleX * 0.5, ventricleScaleY * 0.8, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Interhemispheric fissure
  ctx.strokeStyle = '#1a202c';
  ctx.lineWidth = sulcalWidth;
  ctx.beginPath();
  ctx.moveTo(centerX, centerY - h * 0.42);
  ctx.lineTo(centerX, centerY + h * 0.42);
  ctx.stroke();

  // Cortical sulci / gyri patterns
  ctx.strokeStyle = '#28303f';
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const radOuter = w * 0.38;
    const radInner = w * 0.26;
    ctx.beginPath();
    ctx.moveTo(centerX + Math.cos(angle) * radOuter, centerY + Math.sin(angle) * radOuter);
    ctx.lineTo(centerX + Math.cos(angle) * radInner, centerY + Math.sin(angle) * radInner);
    ctx.stroke();
  }
}

/**
 * Draws Grad-CAM Convolutional Filter Activation Heatmap
 * Focused on medial temporal lobe / periventricular atrophy markers
 */
export function drawGradCAMHeatmap(
  canvas: HTMLCanvasElement,
  stage: AlzheimerClass,
  opacity: number = 0.5,
  colormap: 'jet' | 'viridis' | 'inferno' = 'jet'
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const centerX = w / 2;
  const centerY = h / 2;

  // Save current composite operation
  ctx.save();
  ctx.globalAlpha = opacity;

  // Create focal heat spots centered around the ventricles / temporal lobes
  const focalRadius = stage === 'Non_Demented' ? 45 : stage === 'Very_Mild_Demented' ? 55 : 75;

  const heatGrad = ctx.createRadialGradient(centerX, centerY, 5, centerX, centerY, focalRadius);

  if (colormap === 'jet') {
    heatGrad.addColorStop(0, 'rgba(255, 0, 0, 0.95)');      // Intense Red
    heatGrad.addColorStop(0.3, 'rgba(255, 165, 0, 0.85)');  // Orange
    heatGrad.addColorStop(0.6, 'rgba(255, 255, 0, 0.7)');   // Yellow
    heatGrad.addColorStop(0.85, 'rgba(0, 255, 255, 0.5)');  // Cyan
    heatGrad.addColorStop(1, 'rgba(0, 0, 255, 0)');         // Transparent Blue
  } else if (colormap === 'viridis') {
    heatGrad.addColorStop(0, 'rgba(253, 231, 37, 0.95)');   // Yellow
    heatGrad.addColorStop(0.4, 'rgba(53, 183, 121, 0.8)');   // Green
    heatGrad.addColorStop(0.75, 'rgba(49, 104, 142, 0.6)');  // Blue
    heatGrad.addColorStop(1, 'rgba(68, 1, 84, 0)');         // Purple
  } else {
    // Inferno
    heatGrad.addColorStop(0, 'rgba(252, 255, 164, 0.95)');  // Bright Yellow
    heatGrad.addColorStop(0.35, 'rgba(249, 142, 9, 0.85)'); // Orange
    heatGrad.addColorStop(0.7, 'rgba(187, 55, 84, 0.6)');   // Pinkish Red
    heatGrad.addColorStop(1, 'rgba(0, 0, 4, 0)');           // Dark
  }

  ctx.fillStyle = heatGrad;
  ctx.beginPath();
  ctx.arc(centerX, centerY, focalRadius, 0, Math.PI * 2);
  ctx.fill();

  // Additional secondary activation lobes (hippocampal left/right regions)
  if (stage !== 'Non_Demented') {
    const leftHippo = ctx.createRadialGradient(centerX - 35, centerY + 20, 2, centerX - 35, centerY + 20, 32);
    leftHippo.addColorStop(0, colormap === 'jet' ? 'rgba(255, 50, 0, 0.9)' : 'rgba(249, 142, 9, 0.9)');
    leftHippo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = leftHippo;
    ctx.beginPath();
    ctx.arc(centerX - 35, centerY + 20, 32, 0, Math.PI * 2);
    ctx.fill();

    const rightHippo = ctx.createRadialGradient(centerX + 35, centerY + 20, 2, centerX + 35, centerY + 20, 32);
    rightHippo.addColorStop(0, colormap === 'jet' ? 'rgba(255, 50, 0, 0.9)' : 'rgba(249, 142, 9, 0.9)');
    rightHippo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rightHippo;
    ctx.beginPath();
    ctx.arc(centerX + 35, centerY + 20, 32, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
