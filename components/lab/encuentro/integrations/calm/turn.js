/**
 * What happens while one system is told, in seconds. It is one story for all of the section: what the system brings gets to the board, that
 * goes on with it; in the app somebody does their part and saves it, and what they save goes back to the system; and the agent does its own
 * and proposes what somebody approves. Each system has other drawings (`boards.js`, `apps.js`, `flows.js`), and all of them keep these times.
 */
export const TURN = 10.4;
/** The second that tells it best, for who wants nothing to move. */
export const BEST = 8.6;
/** The one before goes in `leaves`, and what is new is there in `seen`: who goes over a system sees it at once. */
export const CHANGES = { leaves: 0.14, seen: 0.34, rests: TURN - 0.3 };
/** The board is there (`grows`), and what is new gets to it (`comes`). */
export const REPORT = { grows: 0.12, comes: 1.5 };
/** In the app something is done in three steps, and a pointer comes and saves. */
export const APP = { does: [0.7, 1.7, 2.7], comes: 3.7, saves: 5 };
/** The agent is asked, works, proposes, and somebody approves. */
export const AGENT = { asked: 0.3, works: [1, 3.9], proposes: 4.2, comes: 5.4, approved: 6.8 };
/** When what was saved, and what was approved, go back to their system, and how long it takes them. */
export const BACK = [APP.saves + 0.15, AGENT.approved + 0.15];
export const RETURNS = 1.5;
/** Where there is room for only one of the three at a time, each has its own part of a longer turn: when it begins, and how long it is. */
export const STAGES = [[0, 4.6], [4.6, 6.6], [11.2, 9]];
export const LONG = 20.2;
