// Fighter state. One clear job: one fighter's body, state machine and
// moves — walking, jumping, blocking, attacking, being hit, winning.

import { GAME, MOVES, FIGHTERS } from "./config.js";

export const STATE = {
  IDLE: "idle",
  WALK: "walk",
  JUMP: "jump",
  CROUCH: "crouch",
  BLOCK: "block",
  ATTACK: "attack",
  HIT: "hit",
  KO: "ko",
  WIN: "win",
};

export class Fighter {
  constructor(kind, side, x) {
    const def = FIGHTERS[kind];
    this.kind = kind;
    this.def = def;
    this.side = side; // "p1" or "p2"
    this.x = x;
    this.y = GAME.groundY;
    this.vx = 0;
    this.vy = 0;
    this.facing = side === "p1" ? 1 : -1;
    this.hp = def.hp;
    this.meter = 0;
    this.state = STATE.IDLE;
    this.stateFrames = 0;
    this.move = null;
    this.moveFrame = 0;
    this.moveHitDone = false;
    this.airborne = false;
    this.crouching = false;
    this.blocking = false;
    this.walkPhase = 0;
    this.roundsWon = 0;
    this.flash = 0;
    this.koLaunched = false;
  }

  reset(x) {
    this.x = x;
    this.y = GAME.groundY;
    this.vx = 0;
    this.vy = 0;
    this.hp = this.def.hp;
    this.meter = 0;
    this.state = STATE.IDLE;
    this.stateFrames = 0;
    this.move = null;
    this.moveHitDone = false;
    this.airborne = false;
    this.crouching = false;
    this.blocking = false;
    this.flash = 0;
    this.koLaunched = false;
  }

  get busy() {
    return this.state === STATE.ATTACK || this.state === STATE.HIT || this.state === STATE.KO;
  }

  get hurtHeight() {
    return this.crouching ? this.def.height * 0.62 : this.def.height;
  }

  // Can this fighter start a move right now?
  startMove(name) {
    if (this.busy || this.airborne && name !== "airKick") return false;
    if (name === "airKick" && !this.airborne) return false;
    const data = MOVES[name];
    if (name === "surge" && this.meter < (data.costsMeter || 0)) return false;
    if (name === "surge") this.meter -= data.costsMeter;
    this.move = name;
    this.moveFrame = 0;
    this.moveHitDone = false;
    this.state = STATE.ATTACK;
    this.stateFrames = 0;
    return true;
  }

  // Horizontal reach of the current attack, from the fighter's centre.
  attackBox() {
    if (this.state !== STATE.ATTACK || !this.move) return null;
    const data = MOVES[this.move];
    if (this.moveFrame < data.startup || this.moveFrame >= data.startup + data.active) return null;
    const front = this.x + this.facing * (this.def.width / 2);
    return {
      x0: Math.min(front, front + this.facing * data.reach),
      x1: Math.max(front, front + this.facing * data.reach),
      height: data.height,
    };
  }

  takeHit(data, attacker, blocked) {
    if (this.state === STATE.KO) return 0;
    const chip = blocked ? data.damage * GAME.chipDamage : data.damage;
    this.hp = Math.max(0, this.hp - chip);
    this.meter = Math.min(100, this.meter + GAME.meterPerTaken);
    this.flash = 6;
    if (blocked) {
      this.state = STATE.BLOCK;
      this.stateFrames = 0;
      this.vx = attacker.facing * data.knock * 0.35;
      return chip;
    }
    this.state = STATE.HIT;
    this.stateFrames = 0;
    this.move = null;
    this.vx = attacker.facing * data.knock;
    if (data.height === "high" || this.hp <= 0) {
      this.vy = data.height === "high" ? -420 : 0;
      if (this.vy !== 0) this.airborne = true;
    }
    if (this.hp <= 0) {
      this.state = STATE.KO;
      this.stateFrames = 0;
      this.vy = -520;
      this.vx = attacker.facing * 340;
      this.airborne = true;
      this.koLaunched = true;
    }
    return chip;
  }

  update(input, foe, dt) {
    this.stateFrames += 1;
    if (this.flash > 0) this.flash -= 1;
    const speed = GAME.walkSpeed * this.def.speed;

    switch (this.state) {
      case STATE.KO: {
        this.vy += GAME.gravity * dt;
        this.y += this.vy * dt;
        this.x += this.vx * dt;
        if (this.y >= GAME.groundY) {
          this.y = GAME.groundY;
          this.vy = 0;
          this.vx = 0;
          this.airborne = false;
        }
        return;
      }
      case STATE.HIT: {
        if (this.stateFrames > 14) {
          this.state = STATE.IDLE;
          this.stateFrames = 0;
        }
        break;
      }
      case STATE.BLOCK: {
        if (this.stateFrames > 10 && !this.blocking) {
          this.state = STATE.IDLE;
          this.stateFrames = 0;
        }
        break;
      }
      case STATE.ATTACK: {
        const data = MOVES[this.move];
        this.moveFrame += 1;
        if (this.move === "surge" && this.moveFrame <= data.startup + data.active) {
          this.vx = this.facing * GAME.dashSpeed * 0.9;
        }
        if (this.moveFrame >= data.startup + data.active + data.recovery) {
          this.move = null;
          this.state = STATE.IDLE;
          this.stateFrames = 0;
          this.vx = 0;
        }
        break;
      }
      default: {
        // Grounded, free to act.
        this.facing = foe.x >= this.x ? 1 : -1;
        const axis = input.axis(this.side);
        this.blocking = input.heldAction(this.side, "block") && !this.airborne;
        this.crouching = this.blocking;
        if (this.blocking) {
          this.state = STATE.BLOCK;
          this.stateFrames = 0;
          this.vx = 0;
        } else if (this.airborne) {
          this.state = STATE.JUMP;
        } else if (axis !== 0) {
          this.state = STATE.WALK;
          this.walkPhase += dt * 12;
          this.vx = axis * speed;
        } else {
          this.state = STATE.IDLE;
          this.vx = 0;
        }
        if (input.heldAction(this.side, "jump") && !this.airborne) {
          this.vy = -GAME.jumpSpeed;
          this.airborne = true;
          this.state = STATE.JUMP;
        }
        const attack = input.consumeAttack(this.side);
        if (attack) {
          const name = this.airborne ? "airKick" : attack;
          if (this.startMove(name)) return;
        }
        break;
      }
    }

    // Gravity and floor.
    if (this.airborne || this.y < GAME.groundY) {
      this.vy += GAME.gravity * dt;
      this.y += this.vy * dt;
      if (this.y >= GAME.groundY) {
        this.y = GAME.groundY;
        this.vy = 0;
        this.airborne = false;
        if (this.state === STATE.JUMP) {
          this.state = STATE.IDLE;
          this.stateFrames = 0;
        }
      }
    }
    // Horizontal motion with friction while not attacking.
    if (this.state !== STATE.ATTACK || this.move !== "surge") {
      this.x += this.vx * dt;
      if (this.state === STATE.HIT || this.state === STATE.BLOCK) {
        this.vx *= 0.82;
        if (Math.abs(this.vx) < 5) this.vx = 0;
      }
    } else {
      this.x += this.vx * dt;
    }
    this.x = Math.max(70, Math.min(GAME.width - 70, this.x));
  }
}
