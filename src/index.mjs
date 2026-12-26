// SPDX-License-Identifier: GPL-3.0-only
// Native ESM entry for Licy Agent Orb (SSR-safe to import).
import "./orb-states.js";
import "./orb-engine.js";
import LicyAgentOrb from "./agent-orb.js";

export const ORB_STATES = LicyAgentOrb.STATES;
export const isValidState = LicyAgentOrb.isValidState;
export { LicyAgentOrb };
export default LicyAgentOrb;
