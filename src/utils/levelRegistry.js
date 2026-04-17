import levelsWorld1 from "../data/levels-world1.json";
import levelsWorld2 from "../data/levels-world2.json";
import levelsWorld3 from "../data/levels-world3.json";
import levelsWorld4 from "../data/levels-world4.json";
import levelsWorld5 from "../data/levels-world5.json";

const LEVELS_BY_WORLD = {
  world1: levelsWorld1,
  world2: levelsWorld2,
  world3: levelsWorld3,
  world4: levelsWorld4,
  world5: levelsWorld5,
};

export function getLevelsByWorld(worldId) {
  return LEVELS_BY_WORLD[worldId] || [];
}

export function findLevel(worldId, levelId) {
  return getLevelsByWorld(worldId).find((level) => level.id === levelId) || null;
}