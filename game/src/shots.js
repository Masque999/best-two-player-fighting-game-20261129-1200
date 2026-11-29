// Screenshot poses. One clear job: given ?shot=<name>, put the engine in
// a fixed, readable scene and render it — so screenshots are real renders
// of the game's own code, taken in a browser, never edited or composited.

import { PHASE } from "./engine.js";
import { STATE } from "./fighters.js";
import { MOVES } from "./config.js";

// Poses the maker uses for the four screenshots. Each one shows a different
// part of a complete fight: the title, a mid-fight clash, a super move,
// and a round ending with a winner.
export function applyShot(engine, name) {
  const e = engine;
  if (name === "start") {
    e.toTitle();
    e.phaseFrames = 40;
    return;
  }
  if (name === "clash") {
    e.startMatch();
    e.phase = PHASE.FIGHT;
    e.phaseFrames = 0;
    e.announce = "";
    e.p1.x = 560;
    e.p2.x = 720;
    e.p1.hp = 78;
    e.p2.hp = 64;
    e.p1.meter = 42;
    e.p2.meter = 30;
    e.timer = 47;
    e.p1.state = STATE.ATTACK;
    e.p1.move = "cross";
    e.p1.moveFrame = MOVES.cross.startup + 1;
    e.p2.state = STATE.BLOCK;
    e.p2.blocking = true;
    e.addSparks(700, 480, "#7fd4ff", 10, false);
    return;
  }
  if (name === "surge") {
    e.startMatch();
    e.phase = PHASE.FIGHT;
    e.phaseFrames = 0;
    e.announce = "";
    e.p1.x = 480;
    e.p2.x = 760;
    e.p1.hp = 55;
    e.p2.hp = 88;
    e.p1.meter = 12;
    e.p2.meter = 76;
    e.timer = 32;
    e.p1.state = STATE.ATTACK;
    e.p1.move = "surge";
    e.p1.moveFrame = MOVES.surge.startup + 2;
    e.p2.state = STATE.HIT;
    e.p2.stateFrames = 4;
    e.addSparks(740, 500, "#ffd23e", 18, true);
    e.shake = 4;
    return;
  }
  if (name === "ko") {
    e.startMatch();
    e.phase = PHASE.FIGHT;
    e.phaseFrames = 0;
    e.p1.x = 600;
    e.p2.x = 820;
    e.p1.hp = 41;
    e.p2.hp = 0;
    e.p1.meter = 64;
    e.p2.meter = 20;
    e.timer = 18;
    e.p2.state = STATE.KO;
    e.p2.stateFrames = 20;
    e.p2.y = 600;
    e.p1.state = STATE.WIN;
    e.endRound(e.p1, e.p2);
    e.addSparks(820, 480, "#ffd23e", 22, true);
    return;
  }
  // Unknown shot name: plain title.
  e.toTitle();
}
