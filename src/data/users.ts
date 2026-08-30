export interface SauceUser {
  username: string;
  password: string;
  description: string;
}

export const PASSWORD = 'secret_sauce';

/**
 * All six SauceDemo users. Every user shares the same password.
 * `description` documents the known quirk associated with the username,
 * per SauceDemo's public documentation / widely-observed behavior.
 */
export const USERS: Record<string, SauceUser> = {
  standard: {
    username: 'standard_user',
    password: PASSWORD,
    description: 'Baseline user — every flow should work without issues.',
  },
  lockedOut: {
    username: 'locked_out_user',
    password: PASSWORD,
    description: 'Login is rejected with an "Epic sadface" lockout error.',
  },
  problem: {
    username: 'problem_user',
    password: PASSWORD,
    description: 'UI bugs — e.g. product images do not match their products.',
  },
  performanceGlitch: {
    username: 'performance_glitch_user',
    password: PASSWORD,
    description: 'Functionally correct but noticeably slower on page transitions.',
  },
  error: {
    username: 'error_user',
    password: PASSWORD,
    description: 'Prone to intermittent functional errors during interactions.',
  },
  visual: {
    username: 'visual_user',
    password: PASSWORD,
    description: 'Functionally correct but has visual/layout regressions.',
  },
};

/** Users that are expected to authenticate successfully (i.e. everyone except locked_out_user). */
export const LOGINABLE_USERS = Object.entries(USERS).filter(([key]) => key !== 'lockedOut');
