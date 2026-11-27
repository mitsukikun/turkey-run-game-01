// Gobble Dash renderer: every sprite is drawn in code — the turkey, the
// farmer, the farm and the kitchen — on one autumn palette, with a big
// legible HUD and title / end screens that read at a glance.
import { knifeTip } from './world.js';

export class GobbleRender {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.W = 960;
    this.H = 540;
  }

  clear(zone) {
    const ctx = this.ctx;
    const sky = ctx.createLinearGradient(0, 0, 0, 420);
    sky.addColorStop(0, zone.sky);
    sky.addColorStop(1, '#fbe3a1');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.W, this.H);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(830, 70, 34, 0, Math.PI * 2); ctx.fill();
    // Distant hills, barn roofline or kitchen window, by zone.
    ctx.fillStyle = zone.name === 'THE KITCHEN' ? '#b4502e' : '#8a5a24';
    ctx.beginPath();
    ctx.moveTo(0, 380); ctx.quadraticCurveTo(240, 300, 480, 372);
    ctx.quadraticCurveTo(720, 320, 960, 378); ctx.lineTo(960, 430); ctx.lineTo(0, 430);
    ctx.fill();
    if (zone.name === 'THE KITCHEN') this.drawKitchenBack(ctx);
    else this.drawFarmBack(ctx);
  }

  drawFarmBack(ctx) {
    // Red barn, fence posts and a pumpkin patch on the horizon.
    ctx.fillStyle = '#a83226';
    ctx.fillRect(60, 300, 130, 90);
    ctx.beginPath(); ctx.moveTo(45, 302); ctx.lineTo(125, 252); ctx.lineTo(205, 302); ctx.closePath();
    ctx.fillStyle = '#7c241a'; ctx.fill();
    ctx.fillStyle = '#f6c453'; ctx.fillRect(108, 330, 34, 60);
    ctx.fillStyle = '#5d3a17';
    for (let x = 300; x < 960; x += 46) ctx.fillRect(x, 356, 8, 34);
    ctx.fillRect(280, 362, 680, 6);
    ctx.fillStyle = '#e07b24';
    for (const x of [620, 700, 790, 880]) {
      ctx.beginPath(); ctx.ellipse(x, 398, 26, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3f7a2e'; ctx.fillRect(x - 3, 374, 6, 12); ctx.fillStyle = '#e07b24';
    }
  }

  drawKitchenBack(ctx) {
    // Tiled wall, hanging pans and a window over the sink.
    ctx.fillStyle = '#f3e2c2';
    ctx.fillRect(0, 250, 960, 140);
    ctx.strokeStyle = '#d9b98a'; ctx.lineWidth = 2;
    for (let y = 262; y < 390; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(960, y); ctx.stroke(); }
    ctx.fillStyle = '#7fa8c9'; ctx.fillRect(700, 262, 170, 90);
    ctx.fillStyle = '#dfeef7'; ctx.fillRect(712, 274, 146, 66);
    ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 5;
    for (const x of [120, 220, 320]) {
      ctx.beginPath(); ctx.arc(x, 300, 26, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, 274); ctx.lineTo(x, 258); ctx.stroke();
    }
  }

  drawGround(ctx, zone, scroll) {
    ctx.fillStyle = zone.ground;
    ctx.fillRect(0, 448, this.W, 92);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let x = -((scroll % 64) + 64); x < this.W; x += 64) ctx.fillRect(x, 500, 30, 6);
    ctx.fillStyle = '#e8b25e';
    ctx.fillRect(0, 448, this.W, 6);
  }

  drawCorn(ctx, corn) {
    const bobY = Math.sin(corn.bob) * 4;
    ctx.save();
    ctx.translate(corn.x, corn.y + bobY);
    ctx.fillStyle = '#3f7a2e';
    ctx.beginPath(); ctx.ellipse(-8, -14, 5, 12, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8, -14, 5, 12, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath(); ctx.ellipse(0, 0, 11, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8a90c';
    for (let i = -1; i <= 1; i++) { ctx.fillRect(i * 6 - 1, -12, 2, 24); }
    ctx.restore();
  }

  drawHazard(ctx, h, now) {
    const ctx2 = ctx;
    if (h.kind === 'fence') {
      ctx2.fillStyle = '#7a4a21';
      ctx2.fillRect(h.x, h.y, 8, h.h); ctx2.fillRect(h.x + h.w - 8, h.y, 8, h.h);
      ctx2.fillRect(h.x - 4, h.y + 8, h.w + 8, 8); ctx2.fillRect(h.x - 4, h.y + 30, h.w + 8, 8);
    } else if (h.kind === 'hay') {
      ctx2.fillStyle = '#e0a92e';
      ctx2.beginPath(); ctx2.ellipse(h.x + h.w / 2, h.y + h.h / 2, h.w / 2, h.h / 2, 0, 0, Math.PI * 2); ctx2.fill();
      ctx2.strokeStyle = '#b9821a'; ctx2.lineWidth = 3;
      ctx2.beginPath(); ctx2.ellipse(h.x + h.w / 2, h.y + h.h / 2, h.w / 2 - 8, h.h / 2 - 8, 0, 0, Math.PI * 2); ctx2.stroke();
      ctx2.fillStyle = '#5d3a17';
      ctx2.font = 'bold 13px Trebuchet MS, sans-serif'; ctx2.textAlign = 'center';
      ctx2.fillText('HIDE ↓', h.x + h.w / 2, h.y - 8);
    } else if (h.kind === 'oven') {
      ctx2.fillStyle = '#3d3d3d';
      ctx2.fillRect(h.x, h.y, h.w, h.h);
      ctx2.fillStyle = '#ff5a1f';
      const flick = 0.6 + Math.sin(now * 9 + h.x) * 0.4;
      ctx2.globalAlpha = flick;
      ctx2.beginPath();
      ctx2.moveTo(h.x + 10, h.y + h.h - 6);
      ctx2.quadraticCurveTo(h.x + 30, h.y - 18, h.x + 48, h.y + h.h - 6);
      ctx2.quadraticCurveTo(h.x + 66, h.y - 12, h.x + 86, h.y + h.h - 6);
      ctx2.closePath(); ctx2.fill();
      ctx2.globalAlpha = 1;
      ctx2.fillStyle = '#ffd23e';
      ctx2.font = 'bold 13px Trebuchet MS, sans-serif'; ctx2.textAlign = 'center';
      ctx2.fillText('HOT OVEN!', h.x + h.w / 2, h.y - 8);
    } else if (h.kind === 'knife') {
      const tip = knifeTip(h, now);
      ctx2.save();
      ctx2.translate(h.x + h.w / 2, 90);
      ctx2.rotate(tip.angle);
      ctx2.fillStyle = '#c9d4dc';
      ctx2.beginPath();
      ctx2.moveTo(-7, 0); ctx2.lineTo(7, 0); ctx2.lineTo(3, 330); ctx2.lineTo(-3, 330);
      ctx2.closePath(); ctx2.fill();
      ctx2.fillStyle = '#5d3a17'; ctx2.fillRect(-10, 328, 20, 30);
      ctx2.restore();
      // Rail the knife hangs from.
      ctx2.fillStyle = '#3a3a3a';
      ctx2.fillRect(h.x - 30, 78, h.w + 60, 8);
      ctx2.fillStyle = '#a83226';
      ctx2.font = 'bold 13px Trebuchet MS, sans-serif'; ctx2.textAlign = 'center';
      ctx2.fillText('DUCK!', h.x + h.w / 2, 210);
    }
  }

  drawTurkey(ctx, turkey, now) {
    const ctx2 = ctx;
    const flash = now < turkey.hurtFlash && Math.floor(now * 14) % 2 === 0;
    ctx2.save();
    if (flash) ctx2.globalAlpha = 0.35;
    const x = turkey.x;
    const y = turkey.y;
    const legSwing = Math.sin(turkey.flap) * 8;
    // Legs
    ctx2.strokeStyle = '#e07b24'; ctx2.lineWidth = 5; ctx2.lineCap = 'round';
    ctx2.beginPath(); ctx2.moveTo(x + 22, y + 58); ctx2.lineTo(x + 22 + legSwing, y + 68); ctx2.stroke();
    ctx2.beginPath(); ctx2.moveTo(x + 40, y + 58); ctx2.lineTo(x + 40 - legSwing, y + 68); ctx2.stroke();
    // Tail feathers
    const tailColors = ['#a83226', '#e07b24', '#8a5a24'];
    for (let i = 0; i < 3; i++) {
      ctx2.fillStyle = tailColors[i];
      ctx2.save();
      ctx2.translate(x + 8, y + 26);
      ctx2.rotate(-0.7 - i * 0.45);
      ctx2.beginPath(); ctx2.ellipse(-16, 0, 20, 9, 0, 0, Math.PI * 2); ctx2.fill();
      ctx2.restore();
    }
    // Body
    ctx2.fillStyle = '#8a5a24';
    ctx2.beginPath(); ctx2.ellipse(x + 32, y + 34, 26, 24, 0, 0, Math.PI * 2); ctx2.fill();
    ctx2.fillStyle = '#a86a2e';
    ctx2.beginPath(); ctx2.ellipse(x + 36, y + 40, 18, 16, 0, 0, Math.PI * 2); ctx2.fill();
    // Wing, flapping while running
    const wingLift = turkey.jumping ? -14 : Math.sin(turkey.flap) * 4;
    ctx2.fillStyle = '#6e4519';
    ctx2.beginPath(); ctx2.ellipse(x + 28, y + 30 + wingLift, 16, 10, -0.4, 0, Math.PI * 2); ctx2.fill();
    // Head, beak, wattle and worried eye
    ctx2.fillStyle = '#8a5a24';
    ctx2.beginPath(); ctx2.arc(x + 52, y + 12, 13, 0, Math.PI * 2); ctx2.fill();
    ctx2.fillStyle = '#e07b24';
    ctx2.beginPath(); ctx2.moveTo(x + 62, y + 10); ctx2.lineTo(x + 74, y + 14); ctx2.lineTo(x + 62, y + 18); ctx2.closePath(); ctx2.fill();
    ctx2.fillStyle = '#a83226';
    ctx2.beginPath(); ctx2.ellipse(x + 58, y + 24, 4, 7, 0, 0, Math.PI * 2); ctx2.fill();
    ctx2.fillStyle = '#fff';
    ctx2.beginPath(); ctx2.arc(x + 56, y + 8, 5, 0, Math.PI * 2); ctx2.fill();
    ctx2.fillStyle = '#1c1c1c';
    ctx2.beginPath(); ctx2.arc(x + 57, y + 8, 2.5, 0, Math.PI * 2); ctx2.fill();
    if (turkey.hiding) {
      ctx2.fillStyle = 'rgba(224,169,46,0.55)';
      ctx2.beginPath(); ctx2.ellipse(x + 32, y + 34, 34, 28, 0, 0, Math.PI * 2); ctx2.fill();
    }
    ctx2.restore();
  }

  drawFarmer(ctx, farmer, turkeyX, now) {
    const ctx2 = ctx;
    const x = turkeyX - farmer.gap - farmer.width;
    const y = farmer.groundY - 8;
    const stomp = Math.sin(farmer.stomp) * 6;
    ctx2.save();
    // Straw hat
    ctx2.fillStyle = '#e8c25a';
    ctx2.beginPath(); ctx2.ellipse(x + 33, y + 8, 30, 8, 0, 0, Math.PI * 2); ctx2.fill();
    ctx2.fillRect(x + 18, y - 12, 30, 22);
    // Head and moustache
    ctx2.fillStyle = '#f3c99b';
    ctx2.beginPath(); ctx2.arc(x + 33, y + 22, 15, 0, Math.PI * 2); ctx2.fill();
    ctx2.fillStyle = '#5d3a17';
    ctx2.fillRect(x + 22, y + 26, 22, 5);
    ctx2.fillStyle = '#fff';
    ctx2.beginPath(); ctx2.arc(x + 38, y + 18, 3, 0, Math.PI * 2); ctx2.fill();
    ctx2.fillStyle = '#1c1c1c';
    ctx2.beginPath(); ctx2.arc(x + 39, y + 18, 1.6, 0, Math.PI * 2); ctx2.fill();
    // Overalls and shirt
    ctx2.fillStyle = '#a83226';
    ctx2.fillRect(x + 14, y + 38, 38, 26);
    ctx2.fillStyle = '#2e5fa3';
    ctx2.fillRect(x + 14, y + 60, 38, 30);
    // Arms reaching forward, legs stomping
    ctx2.strokeStyle = '#a83226'; ctx2.lineWidth = 7; ctx2.lineCap = 'round';
    ctx2.beginPath(); ctx2.moveTo(x + 48, y + 44); ctx2.lineTo(x + 66, y + 52); ctx2.stroke();
    ctx2.strokeStyle = '#2e2e2e'; ctx2.lineWidth = 6;
    ctx2.beginPath(); ctx2.moveTo(x + 22, y + 88); ctx2.lineTo(x + 22 + stomp, y + 100); ctx2.stroke();
    ctx2.beginPath(); ctx2.moveTo(x + 44, y + 88); ctx2.lineTo(x + 44 - stomp, y + 100); ctx2.stroke();
    if (farmer.mode === 'search') {
      ctx2.fillStyle = '#1c1c1c';
      ctx2.font = 'bold 22px Trebuchet MS, sans-serif'; ctx2.textAlign = 'center';
      ctx2.fillText('?', x + 33, y - 22);
    }
    ctx2.restore();
    return x;
  }

  drawHud(ctx, state) {
    const ctx2 = ctx;
    ctx2.save();
    ctx2.fillStyle = 'rgba(43,26,14,0.82)';
    ctx2.fillRect(0, 0, this.W, 64);
    ctx2.fillStyle = '#ffd76a';
    ctx2.font = 'bold 26px Trebuchet MS, sans-serif';
    ctx2.textAlign = 'left';
    ctx2.fillText(`SCORE ${state.score}`, 16, 28);
    ctx2.fillStyle = '#fff3c4';
    ctx2.font = 'bold 20px Trebuchet MS, sans-serif';
    ctx2.fillText(`${Math.floor(state.distance)} m  ·  ${state.zoneName}`, 16, 54);
    ctx2.textAlign = 'right';
    ctx2.fillStyle = '#ff8a7a';
    ctx2.font = 'bold 26px Trebuchet MS, sans-serif';
    ctx2.fillText('♥'.repeat(Math.max(0, state.lives)) + '♡'.repeat(Math.max(0, 3 - state.lives)), 944, 28);
    ctx2.fillStyle = '#fff3c4';
    ctx2.font = 'bold 16px Trebuchet MS, sans-serif';
    ctx2.fillText(state.muted ? 'MUTED (M)' : `SPEED ${Math.round(state.speed)}`, 944, 54);
    // Farmer proximity bar
    const barW = 220;
    const bx = this.W / 2 - barW / 2;
    ctx2.fillStyle = '#1c1c1c';
    ctx2.fillRect(bx - 2, 12, barW + 4, 16);
    const danger = 1 - state.farmerGap / 190;
    ctx2.fillStyle = danger > 0.66 ? '#ff3b2f' : danger > 0.33 ? '#ff9d1f' : '#7ac74f';
    ctx2.fillRect(bx, 14, barW * danger, 12);
    ctx2.fillStyle = '#fff';
    ctx2.font = 'bold 13px Trebuchet MS, sans-serif';
    ctx2.textAlign = 'center';
    ctx2.fillText(state.farmerMode === 'search' ? 'FARMER IS SEARCHING…' : 'FARMER CLOSING IN!', bx + barW / 2, 40);
    ctx2.restore();
  }

  drawToast(ctx, text) {
    const ctx2 = ctx;
    ctx2.save();
    ctx2.textAlign = 'center';
    ctx2.font = 'bold 26px Trebuchet MS, sans-serif';
    const w = ctx2.measureText(text).width + 36;
    ctx2.fillStyle = 'rgba(43,26,14,0.85)';
    ctx2.beginPath();
    ctx2.roundRect(this.W / 2 - w / 2, 84, w, 44, 10);
    ctx2.fill();
    ctx2.fillStyle = '#ffd76a';
    ctx2.fillText(text, this.W / 2, 114);
    ctx2.restore();
  }

  drawBanner(ctx, text, sub, color) {
    const ctx2 = ctx;
    ctx2.save();
    ctx2.textAlign = 'center';
    ctx2.fillStyle = color;
    ctx2.font = 'bold 52px Trebuchet MS, sans-serif';
    ctx2.strokeStyle = 'rgba(43,26,14,0.9)'; ctx2.lineWidth = 8;
    ctx2.strokeText(text, this.W / 2, 200);
    ctx2.fillText(text, this.W / 2, 200);
    ctx2.fillStyle = '#fff3c4';
    ctx2.font = 'bold 22px Trebuchet MS, sans-serif';
    ctx2.fillText(sub, this.W / 2, 240);
    ctx2.restore();
  }

  drawTitle(ctx, best) {
    const ctx2 = ctx;
    ctx2.save();
    ctx2.fillStyle = 'rgba(43,26,14,0.55)';
    ctx2.fillRect(0, 0, this.W, this.H);
    ctx2.textAlign = 'center';
    ctx2.fillStyle = '#ffd76a';
    ctx2.font = 'bold 64px Trebuchet MS, sans-serif';
    ctx2.strokeStyle = '#7a2e0e'; ctx2.lineWidth = 10;
    ctx2.strokeText('GOBBLE DASH', this.W / 2, 130);
    ctx2.fillText('GOBBLE DASH', this.W / 2, 130);
    ctx2.fillStyle = '#fff3c4';
    ctx2.font = 'bold 30px Trebuchet MS, sans-serif';
    ctx2.fillText('The Great Turkey Escape', this.W / 2, 172);
    ctx2.font = '20px Trebuchet MS, sans-serif';
    ctx2.fillStyle = '#ffe9b8';
    ctx2.fillText('Thanksgiving is coming. The farmer wants dinner. RUN!', this.W / 2, 210);
    ctx2.fillText('Jump fences and ovens  ·  Duck under knives  ·  Hide in hay bales', this.W / 2, 244);
    ctx2.fillText('Grab corn for points  ·  Escape the kitchen to win', this.W / 2, 274);
    ctx2.fillStyle = '#ffd76a';
    ctx2.font = 'bold 26px Trebuchet MS, sans-serif';
    ctx2.fillText('Press SPACE or CLICK to start', this.W / 2, 330);
    ctx2.fillStyle = '#fff3c4';
    ctx2.font = '18px Trebuchet MS, sans-serif';
    ctx2.fillText('SPACE / ↑ jump    ↓ hide in hay    P pause    R restart', this.W / 2, 366);
    if (best > 0) ctx2.fillText(`Best escape score: ${best}`, this.W / 2, 400);
    ctx2.restore();
  }

  drawEnd(ctx, kind, score, distance, best, farmerLine) {
    const ctx2 = ctx;
    ctx2.save();
    ctx2.fillStyle = kind === 'escaped' ? 'rgba(31,90,31,0.72)' : 'rgba(90,16,8,0.72)';
    ctx2.fillRect(0, 0, this.W, this.H);
    ctx2.textAlign = 'center';
    ctx2.fillStyle = kind === 'escaped' ? '#b6f09a' : '#ffb3a3';
    ctx2.font = 'bold 68px Trebuchet MS, sans-serif';
    ctx2.strokeStyle = 'rgba(20,10,5,0.9)'; ctx2.lineWidth = 10;
    const title = kind === 'escaped' ? 'ESCAPED!' : 'CAUGHT!';
    ctx2.strokeText(title, this.W / 2, 150);
    ctx2.fillText(title, this.W / 2, 150);
    ctx2.fillStyle = '#fff3c4';
    ctx2.font = 'bold 24px Trebuchet MS, sans-serif';
    ctx2.fillText(farmerLine, this.W / 2, 198);
    ctx2.font = 'bold 30px Trebuchet MS, sans-serif';
    ctx2.fillText(`Score ${score}   ·   ${Math.floor(distance)} m run`, this.W / 2, 250);
    ctx2.font = '20px Trebuchet MS, sans-serif';
    ctx2.fillText(`Best score: ${best}`, this.W / 2, 288);
    ctx2.fillStyle = '#ffd76a';
    ctx2.font = 'bold 26px Trebuchet MS, sans-serif';
    ctx2.fillText('Press R or CLICK to run again', this.W / 2, 344);
    ctx2.restore();
  }

  drawPaused(ctx) {
    this.drawBanner(ctx, 'PAUSED', 'Press P to keep running', '#ffd76a');
  }
}
