/* What goes on below the title: each theme's world carried down to the podium. Card units: 396 wide, 620 high.
   The steps start at y 568, 542 and 586 (left, middle, right); once a race is run the photos stand on them,
   so the single figures (`!done`) make room and only the setting stays. */
import { layer } from "../kit";
import albert_park from "./albert_park";
import americas from "./americas";
import bahrain from "./bahrain";
import baku from "./baku";
import hungaroring from "./hungaroring";
import jeddah from "./jeddah";
import losail from "./losail";
import madring from "./madring";
import marina_bay from "./marina_bay";
import miami from "./miami";
import monaco from "./monaco";
import monza from "./monza";
import red_bull_ring from "./red_bull_ring";
import rodriguez from "./rodriguez";
import shanghai from "./shanghai";
import silverstone from "./silverstone";
import spa from "./spa";
import suzuka from "./suzuka";
import vegas from "./vegas";
import villeneuve from "./villeneuve";
import yas_marina from "./yas_marina";

const H = 621;
const LOWER = {
  albert_park,
  americas,
  bahrain,
  baku,
  hungaroring,
  jeddah,
  losail,
  madring,
  marina_bay,
  miami,
  monaco,
  monza,
  red_bull_ring,
  rodriguez,
  shanghai,
  silverstone,
  spa,
  suzuka,
  vegas,
  villeneuve,
  yas_marina,
};

/** Lays the lower scene over a finished card; it is painted once per size. */
export const lower = (o, id) => {
  const { g } = o,
    done = o.c.top.length === 3,
    w = g.canvas.width,
    h = g.canvas.height;
  const L = layer(o, `alt-${id}${done ? "-podyum" : ""}`, w, h, (q) => {
    q.scale(w / 396, h / H);
    LOWER[id](q, done);
  });
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(L, 0, 0);
  g.restore();
};
