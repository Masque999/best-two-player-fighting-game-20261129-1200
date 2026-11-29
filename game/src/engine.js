// Match engine. One clear job: the fight itself — fixed-step updates,
// hit resolution, rounds, the timer, hitstop, particles and the result.

import { GAME, MOVES } from "./config.js";
import { Fighter, STATE } from "./fighters.js";
import { makeRng, pick } from "./rng.js";

export const PHASE = {
  TITLE: "title",
  INTRO: "intro",
  FIGHT: "fight",
  ROUND_END: "roundEnd",
  MATCH_END: "matchEnd",
};

const STEP = 1 / 60;

export class Engine {
  constructor(seed) {
    this.seed = seed >>> 0 || 1;
    this.rng = makeRng(this.seed);
    this.p1 = new Fighter("ember", "p1", 380);
    this.p2 = new Fighter("brine", "p2", 900);
    this.phase = PHASE.TITLE;
    this.phaseFrames = 0;
    this.round = 1;
    this.timer = GAME.roundTime;
    this.timerAcc = 0;
    this.hitstop = 0;
    this.shake = 0;
    this.sparks = [];
    this.announce = "";
    this.winner = null;
    this.loser = null;
    this.timeUp = false;
  }

  startMatch() {
    this.p1.roundsWon = 0;
    this.p2.roundsWon = 0;
    this.round = 1;
    this.beginRound();
  }

  beginRound() {
    this.p1.reset(380);
    this.p2.reset(900);
    this.timer = GAME.roundTime;
    this.timerAcc = 0;
    this.hitstop = 0;
    this.shake = 0;
    this.sparks = [];
    this.announce = "ROUND " + this.round;
    this.phase = PHASE.INTRO;
    this.phaseFrames = 0;
    this.winner = null;
    this.loser = null;
    this.timeUp = false;
  }

  toTitle() {
    this.phase = PHASE.TITLE;
    this.phaseFrames = 0;
    this.p1.reset(380);
    this.p2.reset(900);
    this.sparks = [];
  }

  addSparks(x, y, color, count, big) {
    for (let i = 0; i < count; i++) {
      const a = this.rng() * Math.PI * 2;
      const sp = pick(this.rng, 120, big ? 520 : 320);
      this.sparks.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 120,
        life: pick(this.rng, 10, big ? 26 : 18),
        max: 26,
        size: pick(this.rng, 3, big ? 9 : 6),
        color: this.rng() < 0.6 ? color : "#ffffff",
      });
    }
  }

  // One fixed 60 Hz step. Returns an event name for sound, if any.
  step(input) {
    this.phaseFrames += 1;
    input.tick();

    if (this.phase === PHASE.TITLE) {
      if (input.anyKey) {
        input.anyKey = false;
        this.startMatch();
        return "start";
      }
      return null;
    }

    if (this.phase === PHASE.INTRO) {
      if (this.phaseFrames === 50) this.announce = "FIGHT!";
      if (this.phaseFrames > 78) {
        this.phase = PHASE.FIGHT;
        this.phaseFrames = 0;
        this.announce = "";
        input.clear();
      }
      return null;
    }

    if (this.phase === PHASE.ROUND_END || this.phase === PHASE.MATCH_END) {
      this.updateSparks();
      if (this.phase === PHASE.ROUND_END && this.phaseFrames > 150) {
        if (this.p1.roundsWon >= GAME.roundsToWin || this.p2.roundsWon >= GAME.roundsToWin) {
          this.phase = PHASE.MATCH_END;
          this.phaseFrames = 0;
          this.announce = this.winner.def.name + " WINS";
        } else {
          this.round += 1;
          this.beginRound();
        }
      }
      if (this.phase === PHASE.MATCH_END && this.phaseFrames > 420) {
        this.toTitle();
      }
      return null;
    }

    // FIGHT phase.
    if (this.hitstop > 0) {
      this.hitstop -= 1;
      return null;
    }
    this.timerAcc += STEP;
    if (this.timerAcc >= 1) {
      this.timerAcc -= 1;
      this.timer -= 1;
      if (this.timer <= 0) {
        this.timer = 0;
        this.endRoundByTime();
        return "ko";
      }
    }

    this.p1.update(input, this.p2, STEP);
    this.p2.update(input, this.p1, STEP);
    this.separateBodies();
    const event = this.resolveHits();
    this.updateSparks();
    if (this.shake > 0) this.shake -= 0.6;
    return event;
  }

  separateBodies() {
    const minGap = (this.p1.def.width + this.p2.def.width) / 2 + 6;
    const gap = this.p2.x - this.p1.x;
    if (Math.abs(gap) < minGap && !this.p1.airborne && !this.p2.airborne) {
      const push = (minGap - Math.abs(gap)) / 2;
      const dir = gap >= 0 ? 1 : -1;
      this.p1.x = Math.max(70, this.p1.x - push * dir);
      this.p2.x = Math.min(GAME.width - 70, this.p2.x + push * dir);
    }
  }

  resolveHits() {
    for (const [attacker, defender] of [[this.p1, this.p2], [this.p2, this.p1]]) {
      if (attacker.state !== STATE.ATTACK || !attacker.move || attacker.moveHitDone) continue;
      const box = attacker.attackBox();
      if (!box) continue;
      const data = MOVES[attacker.move];
      const inRange = defender.x > box.x0 - defender.def.width / 2 &&
        defender.x < box.x1 + defender.def.width / 2;
      if (!inRange) continue;
      attacker.moveHitDone = true;
      const heightBeatsBlock =
        (data.height === "low" && !defender.crouching) ||
        (data.height === "high" && defender.crouching);
      const blocked = defender.blocking && !heightBeatsBlock && defender.state !== STATE.HIT;
      const dealt = defender.takeHit(data, attacker, blocked);
      attacker.meter = Math.min(100, attacker.meter + (blocked ? GAME.meterPerBlock : data.meter));
      const hitX = defender.x - defender.facing * defender.def.width * 0.4;
      const hitY = GAME.groundY - defender.hurtHeight * (data.height === "low" ? 0.25 : 0.62);
      if (blocked) {
        this.addSparks(hitX, hitY, "#7fd4ff", 8, false);
        this.hitstop = 3;
        return "block";
      }
      this.addSparks(hitX, hitY, attacker.def.accent, 16, data.damage >= 12);
      this.hitstop = data.damage >= 12 ? GAME.hitstopFrames + 2 : GAME.hitstopFrames;
      this.shake = data.damage >= 12 ? 9 : 5;
      if (defender.hp <= 0) {
        this.endRound(attacker, defender);
        return "ko";
      }
      return "hit";
    }
    return null;
  }

  endRound(winner, loser) {
    winner.roundsWon += 1;
    winner.state = STATE.WIN;
    winner.stateFrames = 0;
    winner.move = null;
    this.winner = winner;
    this.loser = loser;
    this.announce = "K.O.";
    this.phase = PHASE.ROUND_END;
    this.phaseFrames = 0;
  }

  endRoundByTime() {
    this.timeUp = true;
    let winner = this.p1;
    let loser = this.p2;
    if (this.p2.hp > this.p1.hp) {
      winner = this.p2;
      loser = this.p1;
    } else if (this.p1.hp === this.p2.hp) {
      winner = null;
    }
    if (winner) {
      this.endRound(winner, loser);
      this.announce = "TIME UP";
    } else {
      this.announce = "DRAW";
      this.phase = PHASE.ROUND_END;
      this.phaseFrames = 0;
      this.winner = null;
      this.loser = null;
    }
  }

  updateSparks() {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * STEP;
      s.y += s.vy * STEP;
      s.vy += 900 * STEP;
      s.life -= 1;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
  }
}
