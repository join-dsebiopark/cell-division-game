import onionIdle from "../assets/mascots/onion/onion_idle.webp";
import onionThink from "../assets/mascots/onion/onion_think.webp";
import onionCongrats from "../assets/mascots/onion/onion_congrats.webp";
import onionWorried from "../assets/mascots/onion/onion_worried.webp";

import greenpepperIdle from "../assets/mascots/greenpepper/greenpepper_idle.webp";
import greenpepperThink from "../assets/mascots/greenpepper/greenpepper_think.webp";
import greenpepperCongrats from "../assets/mascots/greenpepper/greenpepper_congrats.webp";
import greenpepperWorried from "../assets/mascots/greenpepper/greenpepper_worried.webp";

import redpepperIdle from "../assets/mascots/redpepper/redpepper_idle.webp";
import redpepperThink from "../assets/mascots/redpepper/redpepper_think.webp";
import redpepperCongrats from "../assets/mascots/redpepper/redpepper_congrats.webp";
import redpepperWorried from "../assets/mascots/redpepper/redpepper_worried.webp";

import yellowpepperIdle from "../assets/mascots/yellowpepper/yellowpepper_idle.webp";
import yellowpepperThink from "../assets/mascots/yellowpepper/yellowpepper_think.webp";
import yellowpepperCongrats from "../assets/mascots/yellowpepper/yellowpepper_congrats.webp";
import yellowpepperWorried from "../assets/mascots/yellowpepper/yellowpepper_worried.webp";

import chiliIdle from "../assets/mascots/chili/chili_idle.webp";
import chiliThink from "../assets/mascots/chili/chili_think.webp";
import chiliCongrats from "../assets/mascots/chili/chili_congrats.webp";
import chiliWorried from "../assets/mascots/chili/chili_worried.webp";

import peaIdle from "../assets/mascots/pea/pea_idle.webp";
import peaThink from "../assets/mascots/pea/pea_think.webp";
import peaCongrats from "../assets/mascots/pea/pea_congrats.webp";
import peaWorried from "../assets/mascots/pea/pea_worried.webp";

import chickeneggIdle from "../assets/mascots/chickenegg/chickenegg_idle.webp";
import chickeneggThink from "../assets/mascots/chickenegg/chickenegg_think.webp";
import chickeneggCongrats from "../assets/mascots/chickenegg/chickenegg_congrats.webp";
import chickeneggWorried from "../assets/mascots/chickenegg/chickenegg_worried.webp";

import cornIdle from "../assets/mascots/corn/corn_idle.webp";
import cornThink from "../assets/mascots/corn/corn_think.webp";
import cornCongrats from "../assets/mascots/corn/corn_congrats.webp";
import cornWorried from "../assets/mascots/corn/corn_worried.webp";

function makeMascotConfig(id, label, expressions = {}) {
  return {
    id,
    label,
    expressions: {
      idle: null,
      think: null,
      happy: null,
      worried: null,
      congrats: null,
      ...expressions,
    },
  };
}

export const mascotRegistry = {
  onion: makeMascotConfig("onion", "Onion", {
    idle: onionIdle,
    think: onionThink,
    happy: onionCongrats,
    worried: onionWorried,
    congrats: onionCongrats,
  }),

  greenpepper: makeMascotConfig("greenpepper", "Green Pepper", {
    idle: greenpepperIdle,
    think: greenpepperThink,
    happy: greenpepperCongrats,
    worried: greenpepperWorried,
    congrats: greenpepperCongrats,
  }),

  redpepper: makeMascotConfig("redpepper", "Red Pepper", {
    idle: redpepperIdle,
    think: redpepperThink,
    happy: redpepperCongrats,
    worried: redpepperWorried,
    congrats: redpepperCongrats,
  }),

  yellowpepper: makeMascotConfig("yellowpepper", "Yellow Pepper", {
    idle: yellowpepperIdle,
    think: yellowpepperThink,
    happy: yellowpepperCongrats,
    worried: yellowpepperWorried,
    congrats: yellowpepperCongrats,
  }),

  chili: makeMascotConfig("chili", "Chili", {
    idle: chiliIdle,
    think: chiliThink,
    happy: chiliCongrats,
    worried: chiliWorried,
    congrats: chiliCongrats,
  }),

  pea: makeMascotConfig("pea", "Pea", {
    idle: peaIdle,
    think: peaThink,
    happy: peaCongrats,
    worried: peaWorried,
    congrats: peaCongrats,
  }),

  chickenegg: makeMascotConfig("chickenegg", "Chicken & Egg", {
    idle: chickeneggIdle,
    think: chickeneggThink,
    happy: chickeneggCongrats,
    worried: chickeneggWorried,
    congrats: chickeneggCongrats,
  }),

  corn: makeMascotConfig("corn", "Corn", {
    idle: cornIdle,
    think: cornThink,
    happy: cornCongrats,
    worried: cornWorried,
    congrats: cornCongrats,
  }),

  // aliases for existing code
  pepper: makeMascotConfig("pepper", "Pepper", {
    idle: yellowpepperIdle,
    think: yellowpepperThink,
    happy: yellowpepperCongrats,
    worried: yellowpepperWorried,
    congrats: yellowpepperCongrats,
  }),

  chicken: makeMascotConfig("chicken", "Chicken & Egg", {
    idle: chickeneggIdle,
    think: chickeneggThink,
    happy: chickeneggCongrats,
    worried: chickeneggWorried,
    congrats: chickeneggCongrats,
  }),
};

export function getMascotConfig(mascotId) {
  return mascotRegistry[mascotId] ?? mascotRegistry.onion;
}

export function getMascotExpressionSrc(mascotId, expression = "idle") {
  const mascot = getMascotConfig(mascotId);
  return mascot.expressions[expression] ?? mascot.expressions.idle ?? null;
}

export function getMascotExpression({
  completed = false,
  isCorrect = false,
  hasError = false,
  isThinking = false,
} = {}) {
  if (completed) return "congrats";
  if (isCorrect) return "happy";
  if (hasError) return "worried";
  if (isThinking) return "think";
  return "idle";
}