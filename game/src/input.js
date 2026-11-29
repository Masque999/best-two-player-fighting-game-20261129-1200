// Keyboard input. One clear job: turn raw key events into per-player
// intents (held directions plus edge-triggered attack presses) with a small
// input buffer, so a press a few frames early still comes out.

import { CONTROLS } from "./config.js";

const BUFFER_FRAMES = 8;

export class Input {
  constructor() {
    this.held = new Set();
    this.queue = { p1: [], p2: [] };
    this.anyKey = false;
    this.onKeyDown = (event) => {
      if (event.repeat) return;
      this.held.add(event.code);
      this.anyKey = true;
      for (const side of ["p1", "p2"]) {
        const map = CONTROLS[side];
        for (const [action, code] of Object.entries(map)) {
          if (code === event.code) {
            this.queue[side].push({ action, age: 0 });
          }
        }
      }
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) {
        event.preventDefault();
      }
    };
    this.onKeyUp = (event) => {
      this.held.delete(event.code);
    };
  }

  attach() {
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
  }

  // Held direction for one player: -1, 0 or 1, relative to the screen.
  axis(side) {
    const map = CONTROLS[side];
    const left = this.held.has(map.left) ? 1 : 0;
    const right = this.held.has(map.right) ? 1 : 0;
    return right - left;
  }

  heldAction(side, action) {
    return this.held.has(CONTROLS[side][action]);
  }

  // Oldest buffered press of the named action, if any, then consume it.
  consume(side, action) {
    const list = this.queue[side];
    for (let i = 0; i < list.length; i++) {
      if (list[i].action === action) {
        list.splice(i, 1);
        return true;
      }
    }
    return false;
  }

  // Any buffered attack press, oldest first.
  consumeAttack(side) {
    const list = this.queue[side];
    for (const action of ["jab", "cross", "sweep", "upper", "surge"]) {
      for (let i = 0; i < list.length; i++) {
        if (list[i].action === action) {
          list.splice(i, 1);
          return action;
        }
      }
    }
    return null;
  }

  // Age the buffer once per fixed step; stale presses drop out.
  tick() {
    for (const side of ["p1", "p2"]) {
      const list = this.queue[side];
      for (let i = list.length - 1; i >= 0; i--) {
        list[i].age += 1;
        if (list[i].age > BUFFER_FRAMES) list.splice(i, 1);
      }
    }
  }

  clear() {
    this.queue.p1.length = 0;
    this.queue.p2.length = 0;
  }
}
