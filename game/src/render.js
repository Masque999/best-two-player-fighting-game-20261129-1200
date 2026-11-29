// Rendering. One clear job: draw everything on the canvas — the sunset
// cliff stage, both fighters as original vector-drawn characters, the HUD
// (health, timer, rounds, meter), hit sparks and round banners.

import { GAME, HELP_LINES } from "./config.js";
import { PHASE } from "./engine.js";
import { STATE } from "./fighters.js";

function bar(ctx, x, y, w, h, frac, color, flip) {
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = "#3a0d0d";
  ctx.fillRect(x, y, w, h);
  const fw = Math.max(0, w * frac);
  ctx.fillStyle = color;
  if (flip) ctx.fillRect(x + w - fw, y, fw, h);
  else ctx.fillRect(x, y, fw, h);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fillRect(x, y, w, 3);
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    canvas.width = GAME.width;
    canvas.height = GAME.height;
  }

  draw(engine) {
    const ctx = this.ctx;
    const shakeX = engine.shake > 0 ? (Math.random() - 0.5) * engine.shake : 0;
    const shakeY = engine.shake > 0 ? (Math.random() - 0.5) * engine.shake : 0;
    ctx.save();
    ctx.translate(shakeX, shakeY);
    this.drawStage(ctx, engine);
    this.drawFighter(ctx, engine.p2);
    this.drawFighter(ctx, engine.p1);
    this.drawSparks(ctx, engine);
    ctx.restore();
    this.drawHud(ctx, engine);
    if (engine.phase === PHASE.TITLE) this.drawTitle(ctx, engine);
    if (engine.announce) this.drawBanner(ctx, engine.announce);
    if (engine.phase === PHASE.MATCH_END) this.drawMatchEnd(ctx, engine);
  }

  drawStage(ctx, engine) {
    // Sunset sky.
    const sky = ctx.createLinearGradient(0, 0, 0, GAME.groundY);
    sky.addColorStop(0, "#2b1a4d");
    sky.addColorStop(0.45, "#a63d63");
    sky.addColorStop(0.8, "#ff8c42");
    sky.addColorStop(1, "#ffc46b");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, GAME.width, GAME.groundY);
    // Sun.
    ctx.fillStyle = "#ffe9a8";
    ctx.beginPath();
    ctx.arc(640, 430, 86, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,233,168,0.35)";
    ctx.beginPath();
    ctx.arc(640, 430, 120, 0, Math.PI * 2);
    ctx.fill();
    // Far cliffs.
    ctx.fillStyle = "#5a2d55";
    ctx.beginPath();
    ctx.moveTo(0, 600);
    ctx.lineTo(0, 470);
    ctx.lineTo(180, 400);
    ctx.lineTo(330, 480);
    ctx.lineTo(520, 430);
    ctx.lineTo(760, 500);
    ctx.lineTo(980, 420);
    ctx.lineTo(1280, 500);
    ctx.lineTo(1280, 600);
    ctx.closePath();
    ctx.fill();
    // Arena floor.
    const floor = ctx.createLinearGradient(0, GAME.groundY, 0, GAME.height);
    floor.addColorStop(0, "#4a2c1e");
    floor.addColorStop(1, "#241209");
    ctx.fillStyle = floor;
    ctx.fillRect(0, GAME.groundY, GAME.width, GAME.height - GAME.groundY);
    ctx.fillStyle = "#6b4429";
    ctx.fillRect(0, GAME.groundY, GAME.width, 6);
    // Floor planks.
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.lineWidth = 2;
    for (let x = 40; x < GAME.width; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, GAME.groundY + 6);
      ctx.lineTo(x - 30, GAME.height);
      ctx.stroke();
    }
    // Torches at the arena edges.
    for (const tx of [90, 1190]) {
      ctx.fillStyle = "#3a2412";
      ctx.fillRect(tx - 5, 520, 10, 80);
      ctx.fillStyle = "#ff9a2a";
      ctx.beginPath();
      ctx.ellipse(tx, 508, 12, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffe066";
      ctx.beginPath();
      ctx.ellipse(tx, 512, 6, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawFighter(ctx, f) {
    const h = f.def.height;
    const w = f.def.width;
    const crouch = f.crouching || f.state === STATE.BLOCK ? 0.78 : 1;
    const top = f.y - h * crouch;
    const cx = f.x;
    const dir = f.facing;
    const bob = f.state === STATE.WALK ? Math.sin(f.walkPhase) * 3 : 0;
    const flash = f.flash > 0;

    // Shadow.
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(cx, GAME.groundY + 12, w * 0.75, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, top - bob);
    ctx.scale(dir, 1);
    const body = flash ? "#ffffff" : f.def.color;
    const dark = flash ? "#dddddd" : f.def.dark;
    const accent = f.def.accent;

    if (f.kind === "ember") {
      // Cinder Fox: pointed ears, bushy tail, slim fast silhouette.
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(-w * 0.7, h * crouch * 0.55);
      ctx.quadraticCurveTo(-w * 1.5, h * crouch * 0.75, -w * 1.1, h * crouch * 0.2);
      ctx.quadraticCurveTo(-w * 0.9, h * crouch * 0.5, -w * 0.7, h * crouch * 0.55);
      ctx.fill();
      // Legs.
      ctx.fillStyle = dark;
      const step = f.state === STATE.WALK ? Math.sin(f.walkPhase) * 10 : 0;
      ctx.fillRect(-14 + step, h * crouch - 34, 12, 34);
      ctx.fillRect(2 - step, h * crouch - 34, 12, 34);
      // Torso.
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(-16, h * crouch - 30);
      ctx.lineTo(16, h * crouch - 30);
      ctx.lineTo(12, h * crouch * 0.42);
      ctx.lineTo(-12, h * crouch * 0.42);
      ctx.closePath();
      ctx.fill();
      // Belt.
      ctx.fillStyle = accent;
      ctx.fillRect(-16, h * crouch * 0.52, 32, 7);
      // Head with ears.
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(-14, h * crouch * 0.42);
      ctx.lineTo(-10, h * crouch * 0.16);
      ctx.lineTo(-2, h * crouch * 0.36);
      ctx.lineTo(6, h * crouch * 0.14);
      ctx.lineTo(12, h * crouch * 0.36);
      ctx.lineTo(14, h * crouch * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(8, h * crouch * 0.32, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#111";
      ctx.beginPath();
      ctx.arc(9, h * crouch * 0.32, 1.8, 0, Math.PI * 2);
      ctx.fill();
      this.drawArm(ctx, f, body, dark, accent, h, crouch);
    } else {
      // Tide Knight: broad shoulders, horned helm, heavy silhouette.
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(-w * 0.62, h * crouch * 0.62);
      ctx.quadraticCurveTo(-w * 1.15, h * crouch * 0.85, -w * 0.95, h * crouch * 0.3);
      ctx.quadraticCurveTo(-w * 0.7, h * crouch * 0.55, -w * 0.62, h * crouch * 0.62);
      ctx.fill();
      // Legs.
      ctx.fillStyle = dark;
      const step = f.state === STATE.WALK ? Math.sin(f.walkPhase) * 8 : 0;
      ctx.fillRect(-18 + step, h * crouch - 36, 15, 36);
      ctx.fillRect(3 - step, h * crouch - 36, 15, 36);
      // Broad torso + pauldrons.
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(-22, h * crouch - 32);
      ctx.lineTo(22, h * crouch - 32);
      ctx.lineTo(18, h * crouch * 0.4);
      ctx.lineTo(-18, h * crouch * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(-20, h * crouch * 0.42, 11, 0, Math.PI * 2);
      ctx.arc(20, h * crouch * 0.42, 11, 0, Math.PI * 2);
      ctx.fill();
      // Horned helm.
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.moveTo(-16, h * crouch * 0.44);
      ctx.lineTo(-14, h * crouch * 0.12);
      ctx.lineTo(-4, h * crouch * 0.34);
      ctx.lineTo(6, h * crouch * 0.1);
      ctx.lineTo(14, h * crouch * 0.34);
      ctx.lineTo(16, h * crouch * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-14, h * crouch * 0.2);
      ctx.lineTo(-26, h * crouch * 0.02);
      ctx.lineTo(-10, h * crouch * 0.26);
      ctx.closePath();
      ctx.moveTo(12, h * crouch * 0.2);
      ctx.lineTo(26, h * crouch * 0.02);
      ctx.lineTo(8, h * crouch * 0.26);
      ctx.closePath();
      ctx.fill();
      // Visor slit.
      ctx.fillStyle = "#062a33";
      ctx.fillRect(-2, h * crouch * 0.3, 16, 4);
      this.drawArm(ctx, f, body, dark, accent, h, crouch);
    }
    ctx.restore();

    // Block shield.
    if (f.state === STATE.BLOCK) {
      ctx.strokeStyle = "rgba(127,212,255,0.9)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(f.x + dir * 34, f.y - h * 0.55, 34, -Math.PI / 2.4, Math.PI / 2.4);
      ctx.stroke();
    }
    // KO stars.
    if (f.state === STATE.KO) {
      ctx.fillStyle = "#ffd23e";
      ctx.font = "bold 26px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("✦ ✦ ✦", f.x, f.y - h - 12);
    }
  }

  // The attacking arm / leg, posed by the current move and frame.
  drawArm(ctx, f, body, dark, accent, h, crouch) {
    const shoulderY = h * crouch * 0.48;
    ctx.strokeStyle = body;
    ctx.lineCap = "round";
    if (f.state === STATE.ATTACK && f.move) {
      const data = { jab: 0, cross: 1, sweep: 2, upper: 3, surge: 4, airKick: 5 }[f.move];
      if (f.move === "sweep" || f.move === "airKick") {
        // Extended leg.
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(0, h * crouch - 30);
        ctx.lineTo(58, h * crouch - 8);
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(60, h * crouch - 8, 8, 0, Math.PI * 2);
        ctx.fill();
      } else if (f.move === "upper") {
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(4, shoulderY);
        ctx.lineTo(26, shoulderY - 52);
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(27, shoulderY - 54, 9, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Straight punch, reach grows with the move's weight.
        const reach = 34 + data * 10;
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(4, shoulderY);
        ctx.lineTo(reach, shoulderY + 2);
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(reach + 2, shoulderY + 2, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      if (f.move === "surge") {
        ctx.fillStyle = "rgba(255,210,62,0.5)";
        ctx.beginPath();
        ctx.arc(20, shoulderY, 30, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Guard arms.
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(2, shoulderY);
      ctx.lineTo(22, shoulderY + 16);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-2, shoulderY + 6);
      ctx.lineTo(18, shoulderY + 24);
      ctx.stroke();
    }
  }

  drawSparks(ctx, engine) {
    for (const s of engine.sparks) {
      const a = Math.max(0, s.life / s.max);
      ctx.globalAlpha = a;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * a + 1, 0, Math.PI * 2);
      ctx.fill();
      // Star spikes on big hits.
      if (s.size > 6) {
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s.x - 14 * a, s.y);
        ctx.lineTo(s.x + 14 * a, s.y);
        ctx.moveTo(s.x, s.y - 14 * a);
        ctx.lineTo(s.x, s.y + 14 * a);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  drawHud(ctx, engine) {
    const ctx2 = ctx;
    ctx2.textAlign = "left";
    // Player 1 (left).
    ctx2.fillStyle = "#fff";
    ctx2.font = "bold 22px sans-serif";
    ctx2.fillText("P1 · " + engine.p1.def.name, 40, 44);
    bar(ctx2, 40, 52, 460, 22, engine.p1.hp / 100, engine.p1.def.color, false);
    bar(ctx2, 40, 80, 460, 8, engine.p1.meter / 100, "#ffd23e", false);
    for (let i = 0; i < GAME.roundsToWin; i++) {
      ctx2.fillStyle = i < engine.p1.roundsWon ? "#ffd23e" : "rgba(255,255,255,0.25)";
      ctx2.beginPath();
      ctx2.arc(52 + i * 26, 106, 8, 0, Math.PI * 2);
      ctx2.fill();
    }
    // Player 2 (right).
    ctx2.textAlign = "right";
    ctx2.fillText(engine.p2.def.name + " · P2", 1240, 44);
    bar(ctx2, 780, 52, 460, 22, engine.p2.hp / 100, engine.p2.def.color, true);
    bar(ctx2, 780, 80, 460, 8, engine.p2.meter / 100, "#ffd23e", true);
    for (let i = 0; i < GAME.roundsToWin; i++) {
      ctx2.fillStyle = i < engine.p2.roundsWon ? "#ffd23e" : "rgba(255,255,255,0.25)";
      ctx2.beginPath();
      ctx2.arc(1228 - i * 26, 106, 8, 0, Math.PI * 2);
      ctx2.fill();
    }
    // Timer.
    ctx2.textAlign = "center";
    ctx2.fillStyle = "#fff";
    ctx2.font = "bold 44px sans-serif";
    ctx2.fillText(String(engine.timer), 640, 82);
    ctx2.font = "bold 16px sans-serif";
    ctx2.fillStyle = "rgba(255,255,255,0.75)";
    ctx2.fillText("ROUND " + engine.round, 640, 108);
    // Controls hint during the fight.
    if (engine.phase === PHASE.FIGHT) {
      ctx2.font = "13px sans-serif";
      ctx2.fillStyle = "rgba(255,255,255,0.5)";
      ctx2.fillText("P1: A/D move · W jump · S block · F/G/H/T attacks · R surge", 640, 700);
    }
  }

  drawBanner(ctx, text) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "bold 84px sans-serif";
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#ffd23e";
    ctx.strokeStyle = "#7a2d00";
    ctx.lineWidth = 10;
    ctx.strokeText(text, 640, 330);
    ctx.fillText(text, 640, 330);
    ctx.restore();
  }

  drawTitle(ctx, engine) {
    ctx.fillStyle = "rgba(20,8,32,0.55)";
    ctx.fillRect(0, 0, GAME.width, GAME.height);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd23e";
    ctx.font = "bold 110px sans-serif";
    ctx.fillText(GAME.title, 640, 250);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText("Ember the Cinder Fox  vs  Brine the Tide Knight", 640, 310);
    ctx.font = "20px sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillText("Two players, one keyboard. First to 2 rounds.", 640, 350);
    for (let i = 0; i < HELP_LINES.length; i++) {
      ctx.font = "17px sans-serif";
      ctx.fillText(HELP_LINES[i], 640, 410 + i * 30);
    }
    ctx.font = "bold 26px sans-serif";
    ctx.fillStyle = (Math.floor(engine.phaseFrames / 30) % 2 === 0) ? "#ffd23e" : "#ffffff";
    ctx.fillText("PRESS ANY KEY TO FIGHT", 640, 540);
  }

  drawMatchEnd(ctx, engine) {
    ctx.fillStyle = "rgba(20,8,32,0.45)";
    ctx.fillRect(0, 0, GAME.width, GAME.height);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd23e";
    ctx.font = "bold 64px sans-serif";
    ctx.fillText(engine.winner ? engine.winner.def.name + " WINS THE MATCH" : "DRAW", 640, 300);
    if (engine.winner) {
      ctx.fillStyle = "#fff";
      ctx.font = "italic 26px sans-serif";
      ctx.fillText("“" + engine.winner.def.win + "”", 640, 350);
    }
    ctx.font = "20px sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillText("Press any key to return to the title screen", 640, 420);
  }
}
