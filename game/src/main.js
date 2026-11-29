// Bootstrap. One clear job: start the game, run the fixed-step loop, and
// render every frame. In shot mode (?shot=start|clash|surge|ko) it poses
// one deterministic scene and renders it once, for screenshots.

import { Engine } from "./engine.js";
import { Input } from "./input.js";
import { Renderer } from "./render.js";
import { Sound } from "./audio.js";
import { applyShot } from "./shots.js";

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");
const seed = parseInt(params.get("seed") || "20261129", 10);

const canvas = document.getElementById("game");
const engine = new Engine(seed);
const input = new Input();
const renderer = new Renderer(canvas);
const sound = new Sound();
input.attach();

document.addEventListener("pointerdown", () => sound.ensure(), { once: true });
document.addEventListener("keydown", () => {
  sound.ensure();
  sound.startMusic();
}, { once: true });

if (shot) {
  applyShot(engine, shot);
  renderer.draw(engine);
} else {
  let acc = 0;
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= 1 / 60) {
      acc -= 1 / 60;
      const event = engine.step(input);
      if (event) sound.play(event);
    }
    renderer.draw(engine);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
