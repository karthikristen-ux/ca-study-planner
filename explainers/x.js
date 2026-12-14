// Entry for the chapter explainers: picks the machine a spec names and mounts it in a card.
import { k, card } from "./engine.js";
import { bench } from "./m-bench.js";
import { sorter } from "./m-sorter.js";
import { timeline } from "./m-timeline.js";
import { gauges } from "./m-gauges.js";
import { cascade } from "./m-cascade.js";
import { balance } from "./m-balance.js";
import { tanks } from "./m-tanks.js";
export { k };
const MACHINES = { bench, sorter, timeline, gauges, cascade, balance, tanks };
export const machines = MACHINES;
export function render(root, spec) {
  const make = MACHINES[spec.type];
  if (!make) throw new Error("Unknown machine: " + spec.type);
  const m = make(spec);
  root.innerHTML = card(spec, m.svg, m);
  const stage = root.querySelector(".iso-stage"), svg = stage.querySelector("svg");
  const ro = root.querySelector("[data-readout]"), note = root.querySelector("[data-note]");
  const ui = {
    stage, svg,
    readout: (t) => { if (ro && ro.textContent !== t) ro.textContent = t; },
    note: (t) => { if (note && note.textContent !== t) note.textContent = t; },
  };
  m.mount(ui);
  return ui;
}
