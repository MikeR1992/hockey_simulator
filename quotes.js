// ============================================================================
// quotes.js — Movie-Contextual LOTR Character Voice Quote Director
// ============================================================================
// Plays authentic Lord of the Rings character audio quotes (`sounds/quotes/...`)
// matched faithfully to each quote's true movie emotion, speaker perspective
// (scorer vs. teammate vs. conceding side, hitter vs. victim vs. ally medic,
// offender vs. referee vs. witness, shooter vs. relieved defender), and live
// scoreboard state (leading / tied / trailing / late-game deficit).
//
// Audio routing goes through `state.sfx.playQuoteClip(relPath, panNorm, gainScale, interrupt)`
// which:
//   1. Mixes through `HockeyAudioEngine.quoteBusGain` at ~equal perceived
//      loudness with the broadcast announcers (using RMS speech normalization,
//      a +1.8 dB @ 2.1 kHz vocal clarity boost offset from the booth's 2.6 kHz
//      peak, and a dedicated peak limiter directly to destination).
//   2. Automatically forwards over WebSocket via `PlayHub._wrapSfx()` to all
//      multiplayer guests (`?play=1`) with zero snapshot bloat.

import { clamp } from './ai.js';

// Complete catalog of all 176 LOTR character sound files grouped by character,
// tagged with faithful movie-context gameplay situations and scoreboard rules:
//   - requireLeading:      speaker's team must currently lead (`myScore > oppScore`)
//   - requireNotTrailing:  speaker's team must be tied or leading (`myScore >= oppScore`)
//   - requireTrailing:     speaker's team must currently trail (`myScore < oppScore`)
//   - requireMinDeficit:   speaker's team must trail by >= N goals (or trail late in P3/OT)
//   - coachOnly:           only spoken when character is a team coach (never neutral referee)
//   - notSelfActor:        only spoken about a teammate/other player, not oneself
export const CHARACTER_QUOTE_CATALOG = {
  aragorn: [
    // Council of Elrond / Prancing Pony puck- pursuit & takeaways
    { file: 'aragorn/you-cannot-wield-it.mp3', tags: ['steal_attempt', 'takeaway'], weight: 1.45 },
    { file: 'aragorn/that-is-no-trinket-you-carry.mp3', tags: ['steal_attempt', 'takeaway'], weight: 1.3 },
    { file: 'aragorn/i-know-what-hunts-you.mp3', tags: ['forecheck', 'steal_attempt'], weight: 1.2 },
    { file: 'aragorn/but-that-will-not-save-you.mp3', tags: ['steal_attempt', 'hit_delivered', 'slapshot'], weight: 1.25 },
    { file: 'aragorn/are-you-frightened.mp3', tags: ['hit_delivered', 'forecheck'], weight: 1.25 },
    { file: 'aragorn/not-nearly-frightened-enough.mp3', tags: ['hit_delivered', 'forecheck'], weight: 1.25 },
    // Lothlórien border quip to Gimli — hilarious after knocking down a Dwarf (or any heavy check)
    { file: 'aragorn/i-suggest-you-take-some-rest-and-recover-your-strength-master-dwarf.mp3', tags: ['hit_delivered'], vsRace: 'dwarf', allowFallback: false, weight: 2.4 },
    // Battle cry & offensive rush / stealth lines
    { file: 'aragorn/elendil.mp3', tags: ['slapshot', 'goal_scorer', 'hit_delivered'], weight: 1.6 },
    { file: 'aragorn/move-your-feet.mp3', tags: ['rush', 'pass', 'faceoff'], weight: 1.35 },
    { file: 'aragorn/run.mp3', tags: ['big_ben', 'ring_dudes'], weight: 1.4 },
    { file: 'aragorn/i-can-avoid-being-seen-if-i-wish.mp3', tags: ['rush'], weight: 1.25 },
    { file: 'aragorn/but-to-disappear-entirely-that-is-a-rare-gift.mp3', tags: ['rush', 'goal_teammate'], vsRace: 'hobbit', allowFallback: true, weight: 1.1 },
    { file: 'aragorn/i-m-going-to-have-a-look-around.mp3', tags: ['faceoff', 'rush'], weight: 1.05 },
    // Defensive vows (Amon Hen / Council of Elrond)
    { file: 'aragorn/i-swore-to-protect-you.mp3', tags: ['defensive_stop'], weight: 1.45 },
    { file: 'aragorn/if-by-my-life-or-death-i-can-protect-you.mp3', tags: ['defensive_stop', 'faceoff'], weight: 1.2 },
    // Unselfish dish ("I do not want that power") & remorse on penalties ("Same weakness")
    { file: 'aragorn/i-do-not-want-that-power.mp3', tags: ['pass', 'penalty_offender'], weight: 1.15 },
    { file: 'aragorn/same-weakness.mp3', tags: ['penalty_offender', 'shot_missed_close', 'goal_conceded_despair'], weight: 1.2 },
    { file: 'aragorn/i-do-not-know-what-strength-is-in-my-blood.mp3', tags: ['goal_conceded_despair', 'penalty_offender'], requireTrailing: true, weight: 1.15 },
    // Rallying teammates after conceding vs. solemn devotion in defeat (never on goal_scored!)
    { file: 'aragorn/not-if-we-hold-true-to-each-other.mp3', tags: ['goal_conceded_mild', 'faceoff'], weight: 1.4 },
    { file: 'aragorn/i-would-have-gone-with-you-to-the-end.mp3', tags: ['goal_conceded_despair'], requireTrailing: true, weight: 1.25 },
    { file: 'aragorn/oh-no.mp3', tags: ['big_ben', 'goal_conceded_mild', 'shatter_witness_ally'], weight: 1.25 },
    // Calling out to Boromir (pass, Boromir goal, or Boromir shattered)
    { file: 'aragorn/boromir.mp3', tags: ['pass', 'goal_teammate', 'shatter_witness_ally'], withChar: 'boromir', allowFallback: false, weight: 2.3 },
    // Weathertop healer diagnosis when a teammate is shattered on the ice!
    { file: 'aragorn/this-is-beyond-my-skill-to-heal.mp3', tags: ['shatter_witness_ally', 'villager_sub'], weight: 1.85 },
    { file: 'aragorn/he-needs-elvish-medicine.mp3', tags: ['shatter_witness_ally', 'villager_sub'], weight: 1.95 }
  ],

  bilbo: [
    // Bag End Ring-possessiveness on steals & rebounds
    { file: 'bilbo/it-s-mine-i-found-it-it-came-to-me.mp3', tags: ['steal_attempt', 'takeaway'], weight: 1.75 },
    { file: 'bilbo/it-came-to-me.mp3', tags: ['takeaway', 'goal_scorer'], weight: 1.5 },
    { file: 'bilbo/it-could-have-been-mine.mp3', tags: ['shot_missed_close'], weight: 1.8 },
    // Chuckling after scoring
    { file: 'bilbo/did-you-see-their-faces.mp3', tags: ['goal_scorer', 'goal_teammate'], requireNotTrailing: true, weight: 1.6 },
    // Cautious elder advice after surviving a close call / defensive stop
    { file: 'bilbo/and-it-s-times-like-that-my-lad-when-you-have-to-be-extra-careful.mp3', tags: ['defensive_relief', 'defensive_stop'], weight: 1.45 },
    // Grumbling when body-checked or harassed by RingDudes
    { file: 'bilbo/never-giving-me-a-moment-s-peace.mp3', tags: ['hit_taken', 'ring_dudes'], weight: 1.55 },
    { file: 'bilbo/but-age-it-seems-has-finally-caught-up-with-me.mp3', tags: ['hit_taken', 'goal_conceded_despair'], weight: 1.45 },
    // Snapping when committing a penalty / retaliating, and birthday-party exit line marching to the sin bin!
    { file: 'bilbo/well-if-i-m-angry-it-s-your-fault.mp3', tags: ['penalty_offender', 'major_brawl', 'hit_delivered'], weight: 1.65 },
    { file: 'bilbo/and-i-don-t-expect-i-shall-return.mp3', tags: ['penalty_offender'], weight: 1.7 }
  ],

  boromir: [
    // Amon Hen Ring-obsession -> trying to steal / strip the puck!
    // ("It is not yours, save [= except] by unhappy chance! It could have been mine! It should be mine! Give it to me!")
    { file: 'boromir/it-should-be-mine.mp3', tags: ['steal_attempt', 'takeaway'], weight: 2.3 },
    { file: 'boromir/give-it-to-me.mp3', tags: ['steal_attempt'], weight: 1.9 },
    { file: 'boromir/it-is-not-your-save-by-unhappy-chance.mp3', tags: ['steal_attempt', 'takeaway'], weight: 1.45 },
    { file: 'boromir/i-am-no-thief.mp3', tags: ['takeaway', 'penalty_offender'], weight: 1.5 },
    { file: 'boromir/what-chance-do-you-think-you-have.mp3', tags: ['steal_attempt', 'forecheck', 'hit_delivered'], weight: 1.35 },
    { file: 'boromir/i-see-your-mind.mp3', tags: ['takeaway', 'steal_attempt'], weight: 1.35 },
    { file: 'boromir/they-will-find-you.mp3', tags: ['forecheck', 'steal_attempt'], weight: 1.2 },

    // Heavy body checks & intimidation
    { file: 'boromir/now-get-out-of-here-get-out.mp3', tags: ['hit_delivered', 'defensive_stop'], weight: 1.5 },
    { file: 'boromir/get-out.mp3', tags: ['hit_delivered', 'defensive_stop'], weight: 1.4 },
    { file: 'boromir/and-you-will-beg-for-death-before-the-end.mp3', tags: ['hit_delivered', 'major_brawl'], weight: 1.35 },
    { file: 'boromir/you-are-afraid.mp3', tags: ['hit_delivered', 'forecheck'], weight: 1.35 },
    { file: 'boromir/you-fool.mp3', tags: ['hit_delivered', 'penalty_reaction'], weight: 1.3 },
    { file: 'boromir/i-care-not.mp3', tags: ['hit_delivered', 'penalty_offender'], weight: 1.25 },
    { file: 'boromir/you-sure-you-do-not-suffer-needlessly.mp3', tags: ['hit_delivered'], weight: 1.15 },
    // Rivalry barbs specifically aimed at Aragorn when facing him
    { file: 'boromir/all-your-life-you-have-hidden-in-the-shadows.mp3', tags: ['hit_delivered', 'forecheck'], vsChar: 'aragorn', allowFallback: false, weight: 2.2 },
    { file: 'boromir/and-what-would-a-ranger-know-of-this-matter.mp3', tags: ['hit_delivered', 'steal_attempt'], vsChar: 'aragorn', allowFallback: false, weight: 2.2 },

    // True proud / triumphant Gondor lines (ONLY genuinely proud/positive quotes on goals!)
    { file: 'boromir/gondor-will-see-it-done.mp3', tags: ['goal_scorer', 'slapshot', 'rush'], weight: 1.9 },
    { file: 'boromir/by-the-clear-ringing-of-silver-trumpets.mp3', tags: ['goal_scorer', 'goal_teammate'], requireNotTrailing: true, weight: 1.85 },

    // Determined duty, passing & defending Gondor
    { file: 'boromir/he-looks-to-me-to-make-things-right-and-i-would-do-it.mp3', tags: ['faceoff', 'rush', 'slapshot'], weight: 1.45 },
    { file: 'boromir/none-of-us-should-wander-alone.mp3', tags: ['pass', 'faceoff'], weight: 1.3 },
    { file: 'boromir/so-much-depends-on-you.mp3', tags: ['pass', 'healed_return'], weight: 1.3 },
    { file: 'boromir/you-carry-the-fates-of-us-all-little-one.mp3', tags: ['pass'], vsRace: 'hobbit', allowFallback: false, weight: 2.2 },
    { file: 'boromir/aragorn.mp3', tags: ['pass', 'goal_teammate'], withChar: 'aragorn', allowFallback: false, weight: 2.2 },
    { file: 'boromir/are-your-lands-kept-safe.mp3', tags: ['defensive_stop'], weight: 1.45 },
    { file: 'boromir/i-ask-only-for-the-strength-to-defend-my-people.mp3', tags: ['defensive_stop', 'faceoff'], weight: 1.35 },

    // Getting checked / screened / missed shots / sympathy for shattered teammate
    { file: 'boromir/but-i-cannot-see-it.mp3', tags: ['shot_missed_close', 'goal_conceded_mild'], weight: 1.2 },
    { file: 'boromir/i-did-not-see-it.mp3', tags: ['goal_conceded_mild', 'hit_taken'], weight: 1.35 },
    { file: 'boromir/i-will-find-no-rest-here.mp3', tags: ['hit_taken', 'ring_dudes'], weight: 1.25 },
    { file: 'boromir/give-them-a-moment-for-pity-s-sake.mp3', tags: ['shatter_witness_ally', 'goal_conceded_despair'], weight: 1.75 },
    { file: 'boromir/you-suffer-i-see-it-day-by-day.mp3', tags: ['shatter_witness_ally', 'villager_sub'], weight: 1.4 },

    // Remorse or grudging compliance when BOROMIR commits a penalty
    { file: 'boromir/what-have-i-done.mp3', tags: ['penalty_offender'], weight: 2.0 },
    { file: 'boromir/forgive-me.mp3', tags: ['penalty_offender'], weight: 1.75 },
    { file: 'boromir/if-this-is-indeed-the-will-of-the-council.mp3', tags: ['penalty_offender'], weight: 1.45 },
    { file: 'boromir/as-you-wish.mp3', tags: ['penalty_offender', 'pass'], weight: 1.25 },
    { file: 'boromir/have-you-so-little-faith-in-your-own-people.mp3', tags: ['penalty_offender'], weight: 1.3 },
    { file: 'boromir/but-you-will-not-see-that.mp3', tags: ['penalty_offender'], weight: 1.25 },

    // Frustration when ANOTHER player takes a penalty (including teasing a teammate alone in the sin bin!)
    { file: 'boromir/it-is-folly.mp3', tags: ['penalty_reaction', 'goal_conceded_mild'], notSelfActor: true, weight: 1.4 },
    { file: 'boromir/you-will-betray-us.mp3', tags: ['penalty_reaction'], notSelfActor: true, weight: 1.35 },
    { file: 'boromir/i-know-why-you-seek-solitude.mp3', tags: ['penalty_reaction'], notSelfActor: true, weight: 1.5 },

    // Rallying argument when trailing at a faceoff
    { file: 'boromir/but-to-let-that-fear-drive-us-to-destroy-what-hope-we-have-don-t-you-see-that-is-madness.mp3', tags: ['faceoff', 'goal_conceded_mild'], requireTrailing: true, weight: 1.2 },

    // Despair & ruin lines — ONLY when Boromir's team just CONCEDED and is TRAILING (NEVER when scoring or leading!)
    { file: 'boromir/it-is-over.mp3', tags: ['goal_conceded_despair'], requireMinDeficit: 2, weight: 1.6 },
    { file: 'boromir/and-my-city-to-ruin.mp3', tags: ['goal_conceded_despair'], requireTrailing: true, weight: 1.45 },
    { file: 'boromir/and-our-people-lose-faith.mp3', tags: ['goal_conceded_despair'], requireTrailing: true, weight: 1.4 },
    { file: 'boromir/it-is-long-since-we-had-any-hope.mp3', tags: ['goal_conceded_despair'], requireMinDeficit: 2, weight: 1.45 },
    { file: 'boromir/we-should-never-have-come-here.mp3', tags: ['goal_conceded_despair', 'big_ben'], requireMinDeficit: 2, weight: 1.4 },
    { file: 'boromir/not-with-10-000-men-could-you-do-this-it-is-folly.mp3', tags: ['goal_conceded_despair'], requireMinDeficit: 2, weight: 1.4 },
    { file: 'boromir/then-you-did-what-i-could-not.mp3', tags: ['goal_conceded_despair'], requireTrailing: true, weight: 1.2 },
    { file: 'boromir/it-is-a-strange-fate-that-we-should-suffer-so-much-fear-and-doubt.mp3', tags: ['goal_conceded_despair'], requireTrailing: true, weight: 1.15 },

    // Moria / Caradhras chaos lines for Big Ben & RingDudes invasions!
    { file: 'boromir/they-have-a-cave-troll.mp3', tags: ['big_ben'], weight: 3.4 },
    { file: 'boromir/what-is-this-new-devilry.mp3', tags: ['ring_dudes', 'big_ben', 'wizard_lightning'], weight: 2.2 },
    { file: 'boromir/and-all-the-halflings.mp3', tags: ['ring_dudes'], weight: 1.75 },
    { file: 'boromir/this-will-be-the-death-of-the-hobbits.mp3', tags: ['ring_dudes', 'shatter_witness_ally'], vsRace: 'hobbit', allowFallback: true, weight: 1.65 },
    { file: 'boromir/and-if-he-alerts-the-enemy-to-our-whereabouts.mp3', tags: ['ring_dudes'], weight: 1.25 },
    { file: 'boromir/i-like-the-crossing-even-more-dangerous.mp3', tags: ['ring_dudes', 'big_ben'], weight: 1.2 }
  ],

  bree_guard: [
    { file: 'bree_guard/can-t-be-too-careful.mp3', tags: ['defensive_stop', 'defensive_relief', 'big_save'], weight: 1.45 },
    { file: 'bree_guard/all-right-young-sir-i-meant-no-offense.mp3', tags: ['penalty_offender', 'villager_sub'], weight: 1.6 }
  ],

  elrond: [
    { file: 'elrond/destroy-it.mp3', tags: ['slapshot', 'hit_delivered'], weight: 1.8 },
    { file: 'elrond/a-scattered-divided-leaderless.mp3', tags: ['goal_conceded_despair', 'ring_dudes'], requireTrailing: true, weight: 1.5 }
  ],

  frodo: [
    // Stepping up at the draw / carrying into the zone
    { file: 'frodo/i-will-take-it.mp3', tags: ['faceoff', 'rush'], weight: 1.7 },
    { file: 'frodo/then-i-know-what-i-must-do.mp3', tags: ['faceoff', 'rush', 'slapshot'], weight: 1.4 },
    // Offering the puck on a pass ("Take it! I'm giving it to you!")
    { file: 'frodo/take-it.mp3', tags: ['pass'], weight: 1.75 },
    { file: 'frodo/i-m-giving-it-to-you.mp3', tags: ['pass'], weight: 1.7 },
    { file: 'frodo/go.mp3', tags: ['rush', 'pass'], weight: 1.4 },
    { file: 'frodo/quick.mp3', tags: ['rush', 'pass'], weight: 1.4 },
    { file: 'frodo/come-on-1.mp3', tags: ['rush', 'faceoff'], weight: 1.35 },
    // Accomplished celebration (only when tied or ahead after scoring)
    { file: 'frodo/we-did-what-we-set-out-to-do.mp3', tags: ['goal_scorer', 'goal_teammate'], requireNotTrailing: true, weight: 1.75 },
    // Shire / Moria warnings & mithril-vest recovery after taking a hit!
    { file: 'frodo/get-off-the-road.mp3', tags: ['big_ben', 'ring_dudes', 'defensive_stop'], weight: 1.6 },
    { file: 'frodo/stay-away.mp3', tags: ['defensive_stop', 'hit_taken'], weight: 1.4 },
    { file: 'frodo/i-m-all-right-i-m-not-hurt.mp3', tags: ['hit_taken', 'healed_return'], weight: 1.9 },
    { file: 'frodo/excuse-me.mp3', tags: ['rush', 'hit_taken'], weight: 1.25 },
    { file: 'frodo/can-you-protect-me-from-yourself.mp3', tags: ['hit_taken', 'penalty_reaction'], weight: 1.25 },
    // Scolding a reckless teammate penalty / RingDude chaos vs. bewildered in the box
    { file: 'frodo/what-are-you-doing.mp3', tags: ['penalty_reaction', 'ring_dudes'], notSelfActor: true, weight: 1.65 },
    { file: 'frodo/i-don-t-understand.mp3', tags: ['penalty_offender', 'wizard_lightning'], weight: 1.4 },
    { file: 'frodo/i-m-afraid-to-do-it.mp3', tags: ['penalty_offender'], weight: 1.25 },
    { file: 'frodo/and-it-would-seem-like-wisdom-but-for-the-warning-in-my-heart.mp3', tags: ['faceoff'], requireTrailing: true, weight: 1.15 },
    // Anguish on heavy deficit goals or shattered teammate
    { file: 'frodo/i-wish-none-of-this-had-happened.mp3', tags: ['goal_conceded_despair', 'shatter_witness_ally', 'big_ben'], requireTrailing: true, weight: 1.6 },
    { file: 'frodo/nooo.mp3', tags: ['goal_conceded_despair', 'shatter_witness_ally'], weight: 1.65 },
    // Companion callouts
    { file: 'frodo/aragorn-aragorn.mp3', tags: ['pass', 'hit_taken'], withChar: 'aragorn', allowFallback: false, weight: 2.1 },
    { file: 'frodo/gandalf.mp3', tags: ['wizard_lightning', 'shatter_witness_ally'], withChar: 'gandalf', allowFallback: false, weight: 2.0 },
    { file: 'frodo/gandalf-1.mp3', tags: ['wizard_lightning', 'penalty_offender'], withChar: 'gandalf', allowFallback: false, weight: 2.0 }
  ],

  galadriel: [
    // Coach Galadriel warning her bench when scored against or trailing at the dot
    { file: 'galadriel/and-if-you-do-not-find-a-way.mp3', tags: ['goal_conceded_mild', 'goal_conceded_despair', 'faceoff'], coachOnly: true, requireTrailing: true, weight: 1.75 }
  ],

  gandalf: [
    // Wizard Referee / stern Coach authority on penalties & lightning
    { file: 'gandalf/do-not-take-me-for-some-conjurer-of-cheap-tricks.mp3', tags: ['wizard_lightning', 'penalty_referee', 'major_brawl'], weight: 2.1 },
    { file: 'gandalf/there-s-no-need-to-get-angry.mp3', tags: ['penalty_referee', 'wizard_lightning', 'major_brawl'], weight: 1.85 },
    { file: 'gandalf/do-as-i-say.mp3', tags: ['penalty_referee', 'wizard_lightning'], weight: 1.7 },
    { file: 'gandalf/i-suppose-you-think-that-was-terribly-clever.mp3', tags: ['penalty_referee', 'wizard_lightning', 'ring_dudes'], weight: 1.8 },
    { file: 'gandalf/and-i-am-allowed-a-little-peace-from-foolish-questions.mp3', tags: ['penalty_referee'], weight: 1.35 },
    // Signature arrival line at opening puck drop, healed return, or when Coach Gandalf's team scores a clutch goal
    { file: 'gandalf/a-wizard-is-never-iate-frodo-baggins-nor-is-he-early-he-arrives-precisely-when-he-means-to.mp3', tags: ['faceoff', 'healed_return'], weight: 1.6 },
    // Chaos & injury reactions
    { file: 'gandalf/good-gracious-me.mp3', tags: ['ring_dudes', 'big_ben', 'shatter_witness_ally'], weight: 1.85 },
    { file: 'gandalf/the-ground-shakes.mp3', tags: ['big_ben'], weight: 2.6 },
    { file: 'gandalf/that-wound-will-never-fully-heal.mp3', tags: ['shatter_witness_ally', 'villager_sub'], weight: 1.9 },
    { file: 'gandalf/a-few-more-hours-and-you-would-have-been-beyond-our-aid.mp3', tags: ['healed_return'], weight: 2.1 }
  ],

  gimli: [
    // Battle cries, heavy hits & takeaways
    { file: 'gimli/and-my-axe.mp3', tags: ['hit_delivered', 'slapshot', 'goal_scorer'], weight: 1.95 },
    { file: 'gimli/let-them-come.mp3', tags: ['defensive_stop', 'hit_delivered', 'faceoff', 'ring_dudes'], weight: 1.8 },
    { file: 'gimli/and-you-know-what-this-dwarf-says-to-that.mp3', tags: ['hit_delivered', 'slapshot', 'takeaway'], weight: 1.5 },
    { file: 'gimli/i-have-the-eyes-of-a-hawk-and-the-ears-of-a-fox.mp3', tags: ['takeaway', 'steal_attempt'], weight: 1.75 },
    { file: 'gimli/and-i-suppose-you-think-you-are-the-one-to-do-it.mp3', tags: ['steal_attempt', 'hit_delivered'], weight: 1.35 },
    // Anti-Elf rivalry lines strictly when facing an Elf!
    { file: 'gimli/never-trust-an-elf.mp3', tags: ['hit_delivered', 'steal_attempt', 'penalty_reaction'], vsRace: 'elf', allowFallback: false, weight: 2.35 },
    { file: 'gimli/an-elf-witch.mp3', tags: ['hit_taken', 'goal_conceded_mild'], vsRace: 'elf', allowFallback: false, weight: 1.95 },
    // Getting knocked down / brawling
    { file: 'gimli/nobody-tosses-a-dwarf.mp3', tags: ['hit_taken', 'big_ben'], weight: 2.25 },
    { file: 'gimli/not-the-beard.mp3', tags: ['hit_taken', 'major_brawl'], weight: 2.0 },
    { file: 'gimli/recover-my.mp3', tags: ['healed_return', 'hit_taken'], weight: 1.4 },
    // Boisterous celebration (only when tied or leading!) & impatient puck-drop charge
    { file: 'gimli/and-after-that-it-gets-even-better.mp3', tags: ['goal_scorer', 'goal_teammate'], requireNotTrailing: true, weight: 1.85 },
    { file: 'gimli/what-are-we-waiting-for.mp3', tags: ['faceoff', 'rush'], weight: 1.6 },
    // Grumbling on penalties, missed shots & deficits
    { file: 'gimli/i-d-say-we-were-taking-the-long-way-round.mp3', tags: ['goal_conceded_mild', 'faceoff'], requireTrailing: true, weight: 1.35 },
    { file: 'gimli/if-anyone-was-to-ask-for-my-opinion-which-i-note-they-re-not.mp3', tags: ['penalty_offender', 'penalty_reaction'], weight: 1.6 },
    { file: 'gimli/no.mp3', tags: ['shot_missed_close', 'goal_conceded_mild'], weight: 1.3 },
    { file: 'gimli/noo.mp3', tags: ['goal_conceded_despair', 'shatter_witness_ally'], requireTrailing: true, weight: 1.45 }
  ],

  legolas: [
    { file: 'legolas/i-can-feel-it.mp3', tags: ['slapshot', 'rush', 'goal_scorer'], weight: 1.6 },
    { file: 'legolas/we-must-move-on.mp3', tags: ['rush', 'pass', 'faceoff'], weight: 1.55 },
    // Grief line from Lothlórien — only on shattered ally or deep deficit
    { file: 'legolas/i-have-not-the-heart-to-tell-you.mp3', tags: ['shatter_witness_ally', 'goal_conceded_despair'], requireMinDeficit: 2, weight: 1.6 }
  ],

  lurtz: [
    { file: 'lurtz/find-the-halfling.mp3', tags: ['steal_attempt', 'hit_delivered', 'forecheck'], vsRace: 'hobbit', allowFallback: true, weight: 1.9 }
  ],

  merry: [
    { file: 'merry/over-here.mp3', tags: ['pass'], weight: 1.65 },
    { file: 'merry/we-re-coming-too.mp3', tags: ['faceoff', 'rush'], weight: 1.45 },
    { file: 'merry/run.mp3', tags: ['big_ben', 'ring_dudes'], weight: 1.55 },
    { file: 'merry/that-was-good.mp3', tags: ['big_save', 'goal_scorer', 'goal_teammate'], requireNotTrailing: true, weight: 1.75 },
    { file: 'merry/get-down.mp3', tags: ['big_save', 'big_ben'], weight: 1.55 },
    { file: 'merry/i-think-i-ve-broken-something.mp3', tags: ['hit_taken', 'shatter_witness_ally'], weight: 2.0 },
    // Complaining the opponent flopped when Merry's team gets penalized!
    { file: 'merry/he-s-clearly-overreacting.mp3', tags: ['penalty_reaction', 'penalty_offender'], weight: 1.95 },
    { file: 'merry/what-was-that.mp3', tags: ['big_ben', 'ring_dudes', 'defensive_relief', 'wizard_lightning'], weight: 1.7 }
  ],

  pippin: [
    // Joyful goal celebration (only when tied or leading!)
    { file: 'pippin/let-s-get-another-one.mp3', tags: ['goal_scorer', 'goal_teammate'], requireNotTrailing: true, weight: 2.1 },
    { file: 'pippin/great.mp3', tags: ['goal_scorer', 'goal_teammate', 'takeaway'], requireNotTrailing: true, weight: 1.55 },
    { file: 'pippin/that-s-nice.mp3', tags: ['goal_teammate', 'pass'], requireNotTrailing: true, weight: 1.4 },
    { file: 'pippin/come-on.mp3', tags: ['rush', 'faceoff'], weight: 1.5 },
    // Sigh of relief ONLY for the defending side after surviving a crossbar/close call or big save!
    { file: 'pippin/oh-that-was-close.mp3', tags: ['defensive_relief', 'big_save'], weight: 2.05 },
    { file: 'pippin/what-is-going-on.mp3', tags: ['big_ben', 'ring_dudes', 'major_brawl', 'wizard_lightning'], weight: 1.9 },
    // Blaming a teammate after conceding or taking a penalty
    { file: 'pippin/this-was-your-idea.mp3', tags: ['goal_conceded_mild', 'penalty_reaction'], notSelfActor: true, weight: 1.65 },
    // Ironically boasting about "people of intelligence" while heading to the penalty box himself!
    { file: 'pippin/anyway-you-need-people-of-intelligence-on-this-sort-of.mp3', tags: ['penalty_offender', 'faceoff'], weight: 1.65 }
  ],

  sam: [
    { file: 'sam/back-you-devils.mp3', tags: ['big_save', 'defensive_stop', 'hit_delivered', 'ring_dudes'], weight: 2.0 },
    { file: 'sam/don-t-you-lose-him-samwise-gamgee-and-i-don-t-mean-to.mp3', tags: ['big_save', 'defensive_stop'], weight: 1.7 },
    { file: 'sam/i-m-here-to-help-you.mp3', tags: ['big_save', 'pass', 'defensive_stop'], weight: 1.65 },
    { file: 'sam/and-i-m-coming-with-you.mp3', tags: ['faceoff', 'rush'], weight: 1.45 },
    { file: 'sam/i-don-t-think-i-m-getting-the-hang-of-this.mp3', tags: ['goal_conceded_mild', 'goal_conceded_despair', 'hit_taken'], weight: 1.8 }
  ],

  saruman: [
    // Wizard Referee / ruthless Coach punishment lines
    { file: 'saruman/so-you-have-chosen-death.mp3', tags: ['wizard_lightning', 'penalty_referee', 'major_brawl'], weight: 2.1 },
    { file: 'saruman/but-you-have-elected-the-way-of-pain.mp3', tags: ['wizard_lightning', 'penalty_referee', 'shatter_hitter'], weight: 1.95 },
    // Coach-only bench orders & gloating (never spoken by neutral Referee Saruman!)
    { file: 'saruman/and-kill-the-one-who-carries-it.mp3', tags: ['forecheck', 'steal_attempt'], coachOnly: true, weight: 1.7 },
    { file: 'saruman/kill-the-others.mp3', tags: ['hit_delivered', 'major_brawl'], coachOnly: true, weight: 1.6 },
    { file: 'saruman/you-do-not-know-pain-you-do-not-know-fear.mp3', tags: ['faceoff', 'hit_delivered'], coachOnly: true, weight: 1.55 },
    { file: 'saruman/and-yet-you-did-not-have-the-wit-to-see-it.mp3', tags: ['goal_teammate'], coachOnly: true, requireLeading: true, weight: 1.8 },
    { file: 'saruman/i-gave-you-the-chance.mp3', tags: ['goal_teammate', 'penalty_referee'], requireNotTrailing: true, weight: 1.5 },
    { file: 'saruman/we-have-work-to-do.mp3', tags: ['goal_conceded_mild', 'faceoff'], coachOnly: true, weight: 1.65 },
    { file: 'saruman/the-hour-is-later-than-you-think.mp3', tags: ['goal_conceded_despair', 'faceoff'], coachOnly: true, requireTrailing: true, weight: 1.6 },
    { file: 'saruman/and-if-that-fails-where-then-will-you-go.mp3', tags: ['goal_conceded_despair'], coachOnly: true, requireTrailing: true, weight: 1.5 }
  ],

  sauron: [
    { file: 'sauron/i-see-you.mp3', tags: ['big_save', 'takeaway', 'forecheck', 'goal_teammate'], requireNotTrailing: true, weight: 1.65 }
  ]
};

const MAJOR_EVENT_TAGS = new Set([
  'goal_scorer',
  'goal_teammate',
  'goal_conceded_mild',
  'goal_conceded_despair',
  'wizard_lightning',
  'penalty_offender',
  'penalty_referee',
  'penalty_reaction',
  'major_brawl',
  'big_ben',
  'ring_dudes',
  'shatter_witness_ally',
  'shatter_hitter',
  'healed_return',
  'villager_sub'
]);

const INTERRUPT_EVENT_TAGS = new Set([
  'goal_scorer',
  'goal_teammate',
  'goal_conceded_despair',
  'wizard_lightning',
  'big_ben',
  'shatter_witness_ally',
  'major_brawl'
]);

function normalizeSlug(raw) {
  return String(raw || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
}

export function resolvePlayerQuoteChar(player) {
  if (!player || player.isRingDude || player.isBigBen) return null;
  if (player.isEmergencyVillager || player.isEmergencyVillagerSub) {
    const r = String(player.race || '').toLowerCase();
    if (r === 'man' || r === 'hobbit' || !r) return 'bree_guard';
  }
  const pid = normalizeSlug(player.player_id);
  const name = normalizeSlug(player.name);
  const keys = [pid, name];
  for (const k of keys) {
    if (!k) continue;
    if (k === 'aragorn') return 'aragorn';
    if (k === 'bilbo' || k === 'bilbobaggins') return 'bilbo';
    if (k === 'boromir') return 'boromir';
    if (k === 'elrond' || k === 'lordelrond') return 'elrond';
    if (k === 'frodo' || k === 'frodobaggins') return 'frodo';
    if (k === 'gimli') return 'gimli';
    if (k === 'legolas') return 'legolas';
    if (k === 'lurtz') return 'lurtz';
    if (k === 'merry' || k === 'merrybrandybuck' || k === 'meriadoc') return 'merry';
    if (k === 'pippin' || k === 'pippintook' || k === 'peregrintook') return 'pippin';
    if (k === 'sam' || k === 'samwise' || k === 'samgamgee' || k === 'samwisegamgee') return 'sam';
    if (k === 'mouthofsauron' || k === 'sauron') return 'sauron';
    if (k === 'billferney' || k === 'billferny' || k === 'barlimanbutterbur') return 'bree_guard';
  }
  return null;
}

function resolveNamedOfficialChar(rawName, isReferee = false, race = '') {
  const s = normalizeSlug(rawName);
  if (!s) return null;
  if (s.includes('gandalf')) return 'gandalf';
  if (s.includes('saruman')) return 'saruman';
  if (s.includes('galadriel')) return 'galadriel';
  if (s.includes('sauron')) return 'sauron';
  if (s.includes('butterbur') || s.includes('barliman') || s.includes('grubb') || s.includes('ferny') || s.includes('ferney')) {
    return 'bree_guard';
  }
  if (isReferee && String(race || '').toLowerCase() === 'man') {
    return 'bree_guard';
  }
  return null;
}

function ensureQuoteDirectorState(state) {
  if (!state._quoteDirector) {
    state._quoteDirector = {
      elapsed: 12.0, // Ready right from opening puck drop
      lastAnyQuoteAt: -99,
      lastMajorQuoteAt: -99,
      charCooldownUntil: Object.create(null),
      recentFiles: [],
      lastPassSeq: -1,
      slapSpokenById: Object.create(null),
      rushCooldownUntil: 3.5,
      faceoffSpokenPeriodKey: ''
    };
  }
  return state._quoteDirector;
}

function collectMatchParticipants(state) {
  const byChar = new Map();
  const addParticipant = (char, entry) => {
    if (!char || !CHARACTER_QUOTE_CATALOG[char]) return;
    if (!byChar.has(char)) byChar.set(char, []);
    byChar.get(char).push(entry);
  };

  if (Array.isArray(state.players)) {
    for (const p of state.players) {
      if (!p || p.shatteredState === 'on_ice') continue;
      const ch = resolvePlayerQuoteChar(p);
      if (ch) {
        addParticipant(ch, {
          char: ch,
          role: p.isGoalie ? 'goalie' : 'skater',
          team: p.team,
          player: p,
          x: Number.isFinite(p.x) ? p.x : 100
        });
      }
    }
  }

  // Bench coaches (left bench ~x=76, right bench ~x=124)
  for (const side of ['left', 'right']) {
    const rawCoach =
      (state.teamCoaches && state.teamCoaches[side]) ||
      (state.coaches && state.coaches[side] && state.coaches[side].name) ||
      '';
    const ch = resolveNamedOfficialChar(rawCoach, false);
    if (ch) {
      addParticipant(ch, {
        char: ch,
        role: 'coach',
        team: side,
        player: null,
        x: side === 'left' ? 76 : 124
      });
    }
  }

  // Active on-ice referee crew (neutral: team === null)
  const refs = Array.isArray(state.referees) && state.referees.length > 0
    ? state.referees
    : (state.referee ? [state.referee] : []);
  for (const ref of refs) {
    if (!ref) continue;
    const ch = resolveNamedOfficialChar(ref.name, true, ref.race);
    if (ch) {
      addParticipant(ch, {
        char: ch,
        role: 'referee',
        team: null,
        referee: ref,
        x: Number.isFinite(ref.x) ? ref.x : 100
      });
    }
  }

  return byChar;
}

function getScoreDiffForTeam(state, teamSide) {
  if (!state || !state.score || (teamSide !== 'left' && teamSide !== 'right')) return null;
  const oppSide = teamSide === 'left' ? 'right' : 'left';
  const myScore = Number(state.score[teamSide] || 0);
  const oppScore = Number(state.score[oppSide] || 0);
  return myScore - oppScore;
}

function isLateClutchClock(state) {
  if (!state) return false;
  if (state.isOvertime || (state.period || 1) > 3) return true;
  if ((state.period || 1) >= 3) {
    const dur = Number(state.periodDuration || 1200);
    const clk = Number(state.clock ?? dur);
    return clk <= Math.max(180, dur * 0.22);
  }
  return false;
}

function chooseClipForCharacter(state, qd, speaker, tag, context, participants) {
  const pool = CHARACTER_QUOTE_CATALOG[speaker.char];
  if (!pool || pool.length === 0) return null;

  const targetChar = context.target ? resolvePlayerQuoteChar(context.target) : (context.targetChar || null);
  const targetRace = String((context.target && context.target.race) || context.targetRace || '').toLowerCase();
  const partnerChar = context.partner ? resolvePlayerQuoteChar(context.partner) : (context.partnerChar || null);
  const actorChar = context.actor ? resolvePlayerQuoteChar(context.actor) : null;

  const scoreDiff = getScoreDiffForTeam(state, speaker.team);
  const lateGame = isLateClutchClock(state);

  const candidates = [];
  for (const item of pool) {
    if (!item.tags.includes(tag)) continue;

    // Never allow a neutral Referee to deliver partisan bench-coach lines
    if (item.coachOnly && speaker.role !== 'coach') continue;

    // Never allow an offender to deliver "witness scolding a teammate" lines about themselves
    if (item.notSelfActor && actorChar && actorChar === speaker.char && speaker.role !== 'coach') continue;

    // Scoreboard emotional valence guards (only restrict team-affiliated speakers when score exists)
    if (scoreDiff !== null && !context.ignoreScoreGuard) {
      if (item.requireLeading && !(scoreDiff > 0)) continue;
      if (item.requireNotTrailing && !(scoreDiff >= 0)) continue;
      // Exception: arena-wide chaos tags like `big_ben` or `shatter_witness_ally` don't require trailing even if shared on a despair clip
      const isChaosOrInjuryTag = tag === 'big_ben' || tag === 'ring_dudes' || tag === 'shatter_witness_ally';
      if (!isChaosOrInjuryTag) {
        if (item.requireTrailing && !(scoreDiff < 0)) continue;
        if (typeof item.requireMinDeficit === 'number') {
          const deficit = -scoreDiff;
          const lateOneGoalLoss = lateGame && deficit >= 1;
          if (deficit < item.requireMinDeficit && !lateOneGoalLoss) continue;
        }
      }
    }

    let w = item.weight || 1.0;

    if (item.withChar) {
      const directLink = partnerChar === item.withChar || targetChar === item.withChar || actorChar === item.withChar;
      const presentOnSameSide =
        directLink ||
        (participants.has(item.withChar) &&
          (!speaker.team || participants.get(item.withChar).some(e => e.team && e.team === speaker.team)));
      if (directLink) {
        w *= 2.5;
      } else if (presentOnSameSide && tag !== 'pass') {
        w *= 1.1;
      } else if (!item.allowFallback) {
        continue;
      } else {
        w *= 0.35;
      }
    }

    if (item.vsChar) {
      if (targetChar === item.vsChar) {
        w *= 2.5;
      } else if (participants.has(item.vsChar) && speaker.team && participants.get(item.vsChar).some(e => e.team && e.team !== speaker.team)) {
        w *= 1.15;
      } else if (!item.allowFallback) {
        continue;
      } else {
        w *= 0.4;
      }
    }

    if (item.vsRace) {
      if (targetRace === item.vsRace) {
        w *= 2.4;
      } else if (!item.allowFallback) {
        continue;
      } else {
        w *= 0.5;
      }
    }

    // Strongly deprioritize recently played clips so lines stay fresh all game
    const recentIdx = qd.recentFiles.lastIndexOf(item.file);
    if (recentIdx !== -1) {
      const age = qd.recentFiles.length - 1 - recentIdx;
      if (age < 4) w *= 0.04;
      else if (age < 10) w *= 0.16;
      else w *= 0.42;
    }

    if (w > 0.001) {
      candidates.push({ file: item.file, weight: w });
    }
  }

  if (candidates.length === 0) return null;

  let total = 0;
  for (const c of candidates) total += c.weight;
  let r = Math.random() * total;
  for (const c of candidates) {
    r -= c.weight;
    if (r <= 0) return c.file;
  }
  return candidates[candidates.length - 1].file;
}

// Backwards-compatible alias normalization so external callers/tests using legacy tags
// map cleanly onto the perspective-accurate movie tags.
function normalizeEventTag(rawTag, ev, state) {
  if (rawTag === 'goal_scored') {
    return ev.actor ? 'goal_scorer' : 'goal_teammate';
  }
  if (rawTag === 'goal_conceded') {
    const side = ev.team || (ev.actor && ev.actor.team) || null;
    const diff = getScoreDiffForTeam(state, side);
    if (diff !== null && (diff <= -2 || (diff < 0 && isLateClutchClock(state)))) {
      return 'goal_conceded_despair';
    }
    return 'goal_conceded_mild';
  }
  if (rawTag === 'penalty_committed') {
    return 'penalty_offender';
  }
  if (rawTag === 'shatter') {
    return 'shatter_witness_ally';
  }
  if (rawTag === 'close_call') {
    return ev.actor ? 'shot_missed_close' : 'defensive_relief';
  }
  return rawTag;
}

/**
 * Trigger a contextual LOTR character audio quote for an on-ice event.
 */
export function triggerQuoteEvent(state, ev) {
  if (!state || !ev || !ev.tag) return false;
  if (!state.sfx || typeof state.sfx.playQuoteClip !== 'function') return false;

  const qd = ensureQuoteDirectorState(state);
  const tag = normalizeEventTag(ev.tag, ev, state);
  const isMajor = MAJOR_EVENT_TAGS.has(tag);
  const now = qd.elapsed;

  // Respect global pacing so quotes enhance the broadcast without chattering nonstop
  const minGap = ev.force ? 0.0 : (isMajor ? 2.1 : 5.4);
  if (now - qd.lastAnyQuoteAt < minGap) return false;

  if (!ev.force && typeof ev.chance === 'number' && Math.random() > ev.chance) {
    return false;
  }

  const participants = collectMatchParticipants(state);
  if (participants.size === 0) return false;

  const targetTeam = ev.team || (ev.actor && ev.actor.team) || null;
  const speakerOptions = [];
  const pushSpeaker = (char, role, x, team, priorityWeight = 1.0) => {
    if (!char || !participants.has(char)) return;
    if (!ev.force && (qd.charCooldownUntil[char] || 0) > now) return;
    if (speakerOptions.some(s => s.char === char && s.role === role)) return;
    speakerOptions.push({ char, role, x, team, priorityWeight });
  };

  // 1. Direct actor (skater/goalie who stole the puck, threw the hit, took the hit, scored, saved, etc.)
  if (ev.actor && !ev.excludeActor) {
    const actorChar = resolvePlayerQuoteChar(ev.actor);
    if (actorChar) {
      pushSpeaker(actorChar, ev.actor.isGoalie ? 'goalie' : 'skater', ev.actor.x, ev.actor.team, 3.2);
    }
  }

  // 2. Active referee ONLY when explicitly allowed for officiating/chaos events (NEVER on partisan team goals!)
  if (ev.allowReferee || tag === 'wizard_lightning' || tag === 'penalty_referee') {
    for (const [ch, list] of participants.entries()) {
      const refEntry = list.find(e => e.role === 'referee');
      if (refEntry) {
        const refW = (tag === 'wizard_lightning' || tag === 'penalty_referee') ? 3.6 : 1.8;
        pushSpeaker(ch, 'referee', refEntry.x, null, refW);
      }
    }
  }

  // 3. Bench coach strictly on the matching `targetTeam` side
  if (ev.allowCoach !== false && targetTeam) {
    for (const [ch, list] of participants.entries()) {
      const coachEntry = list.find(e => e.role === 'coach' && e.team === targetTeam);
      if (coachEntry) {
        pushSpeaker(ch, 'coach', coachEntry.x, targetTeam, isMajor ? 1.55 : 0.85);
      }
    }
  }

  // 4. Teammates (strictly `e.team === targetTeam` when `targetTeam` is set — NEVER neutral referees or opponents!)
  //    or arena-wide witnesses when `targetTeam === null` (e.g. Big Ben / RingDudes chaos).
  if (ev.allowTeammates || ev.allowAnyPresent) {
    for (const [ch, list] of participants.entries()) {
      const matching = targetTeam
        ? list.find(e => e.team === targetTeam && (!ev.excludeActor || !ev.actor || e.player !== ev.actor))
        : list.find(e => e.role !== 'referee' || ev.allowReferee);
      if (matching) {
        const w = (tag === 'big_ben' && ch === 'boromir') ? 3.8 : 1.2;
        pushSpeaker(ch, matching.role, matching.x, matching.team, w);
      }
    }
  }

  if (speakerOptions.length === 0) return false;

  // Score each candidate speaker by whether they actually have a movie-appropriate clip for this situation
  const viable = [];
  for (const sp of speakerOptions) {
    const clip = chooseClipForCharacter(
      state,
      qd,
      sp,
      tag,
      {
        actor: ev.actor || null,
        target: ev.target || null,
        targetRace: ev.targetRace || (ev.target && ev.target.race) || '',
        partner: ev.partner || null,
        ignoreScoreGuard: Boolean(ev.force && ev.ignoreScoreGuard)
      },
      participants
    );
    if (clip) {
      viable.push({ ...sp, clip });
    }
  }

  if (viable.length === 0) return false;

  let sumW = 0;
  for (const v of viable) sumW += v.priorityWeight;
  let pick = viable[0];
  let roll = Math.random() * sumW;
  for (const v of viable) {
    roll -= v.priorityWeight;
    if (roll <= 0) {
      pick = v;
      break;
    }
  }

  const panNorm = clamp((((Number.isFinite(pick.x) ? pick.x : 100) - 100) / 160), -0.28, 0.28);
  const gainScale = isMajor ? 1.12 : 1.05;
  const shouldInterrupt = Boolean(
    INTERRUPT_EVENT_TAGS.has(tag) && (now - qd.lastMajorQuoteAt >= 1.6 || ev.force)
  );

  state.sfx.playQuoteClip(pick.clip, panNorm, gainScale, shouldInterrupt);

  qd.lastAnyQuoteAt = now;
  if (isMajor) qd.lastMajorQuoteAt = now;
  qd.charCooldownUntil[pick.char] = now + (isMajor ? 5.0 : 9.5);
  qd.recentFiles.push(pick.clip);
  if (qd.recentFiles.length > 22) qd.recentFiles.shift();
  state._lastPlayedQuote = { clip: pick.clip, char: pick.char, tag, role: pick.role, team: pick.team, at: now };
  return true;
}

/**
 * Per-tick ambient contextual watcher called from `stepSimulation` in `physics.js`.
 */
export function stepAmbientQuotes(state, dt) {
  if (!state || !state.sfx || typeof state.sfx.playQuoteClip !== 'function') return;
  const qd = ensureQuoteDirectorState(state);
  qd.elapsed += Math.max(0, Number(dt) || 0);

  if (state.phase === 'faceoff') {
    const fKey = `${state.period}:${Math.round(state.clock || 0)}`;
    if (qd.faceoffSpokenPeriodKey !== fKey && (state.phaseTimer || 0) > 0.55) {
      qd.faceoffSpokenPeriodKey = fKey;
      const isOpeningOrClutch =
        Math.abs((state.clock || 0) - (state.periodDuration || 1200)) < 5 ||
        isLateClutchClock(state);
      if (isOpeningOrClutch) {
        triggerQuoteEvent(state, {
          tag: 'faceoff',
          allowReferee: Math.abs((state.clock || 0) - (state.periodDuration || 1200)) < 5,
          allowCoach: true,
          allowAnyPresent: true,
          chance: 0.55
        });
      }
    }
    return;
  }

  if (state.phase !== 'play' || !Array.isArray(state.players) || !state.puck) return;
  const puck = state.puck;

  // 1. Detect newly released passes (`puck.passSeq`)
  if (typeof puck.passSeq === 'number' && puck.passSeq !== qd.lastPassSeq) {
    qd.lastPassSeq = puck.passSeq;
    if (puck.passerId != null && puck.passTargetId != null) {
      const passer = state.players.find(p => p && p.id === puck.passerId);
      const receiver = state.players.find(p => p && p.id === puck.passTargetId);
      if (passer && resolvePlayerQuoteChar(passer)) {
        const receiverChar = receiver ? resolvePlayerQuoteChar(receiver) : null;
        const passerChar = resolvePlayerQuoteChar(passer);
        const lorePair =
          (passerChar === 'boromir' && (receiverChar === 'aragorn' || (receiver && receiver.race === 'hobbit'))) ||
          (passerChar === 'aragorn' && receiverChar === 'boromir') ||
          (passerChar === 'frodo' && receiverChar === 'aragorn');
        triggerQuoteEvent(state, {
          tag: 'pass',
          actor: passer,
          partner: receiver || null,
          target: receiver || null,
          allowCoach: false,
          chance: lorePair ? 0.78 : 0.28
        });
      }
    }
  }

  // 2. Detect slapshot windup battle cries ("Elendil!", "And my axe!", "Destroy it!")
  const owner = puck.owner || (puck.ownerId != null ? state.players.find(p => p && p.id === puck.ownerId) : null);
  if (owner && (owner.slapWindupTimer || 0) > 0.04) {
    const prevAt = qd.slapSpokenById[owner.id] || -99;
    if (qd.elapsed - prevAt > 6.0 && resolvePlayerQuoteChar(owner)) {
      qd.slapSpokenById[owner.id] = qd.elapsed;
      triggerQuoteEvent(state, {
        tag: 'slapshot',
        actor: owner,
        allowCoach: false,
        chance: 0.65
      });
    }
  }

  // 2b. Human poke-check button lunge near the opposing puck carrier ("It should be mine!", "Give it to me!")
  for (const p of state.players) {
    if (!p || p.isGoalie || (p.pokeLungeTimer || 0) <= 0.20) continue;
    if (!resolvePlayerQuoteChar(p)) continue;
    const targetCarrier = (owner && owner.team !== p.team) ? owner : null;
    const refX = targetCarrier ? targetCarrier.x : puck.x;
    const refY = targetCarrier ? targetCarrier.y : puck.y;
    if (Math.hypot(p.x - refX, p.y - refY) <= 15.0) {
      const ch = resolvePlayerQuoteChar(p);
      triggerQuoteEvent(state, {
        tag: 'steal_attempt',
        actor: p,
        target: targetCarrier,
        allowCoach: false,
        chance: ch === 'boromir' ? 0.85 : 0.60
      });
      break;
    }
  }

  // 3. Detect fast offensive rushes / breakaways & hungry forecheckers closing in to steal!
  if (owner && !owner.isGoalie && qd.elapsed >= qd.rushCooldownUntil) {
    const attackDir = owner.team === 'left' ? 1 : -1;
    const vxAttack = (owner.vx || 0) * attackDir;
    const crossedBlue = owner.team === 'left' ? owner.x > 122 : owner.x < 78;

    let closestChaser = null;
    let bestDist = 12.0;
    for (const p of state.players) {
      if (!p || p.team === owner.team || p.isGoalie || p.shatteredState || (p.knockdownTimer || 0) > 0) continue;
      if (!resolvePlayerQuoteChar(p)) continue;
      const d = Math.hypot(p.x - owner.x, p.y - owner.y);
      if (d < bestDist && d > 3.2) {
        const toX = (owner.x - p.x) / Math.max(d, 0.01);
        const toY = (owner.y - p.y) / Math.max(d, 0.01);
        const closing = (p.vx || 0) * toX + (p.vy || 0) * toY;
        if (closing > 9.5) {
          bestDist = d;
          closestChaser = p;
        }
      }
    }

    if (closestChaser) {
      qd.rushCooldownUntil = qd.elapsed + 3.2;
      const chaserChar = resolvePlayerQuoteChar(closestChaser);
      const chance = (chaserChar === 'boromir' || (chaserChar === 'lurtz' && owner.race === 'hobbit')) ? 0.62 : 0.36;
      triggerQuoteEvent(state, {
        tag: 'forecheck',
        actor: closestChaser,
        target: owner,
        team: closestChaser.team,
        allowCoach: true,
        chance
      }) || triggerQuoteEvent(state, {
        tag: 'steal_attempt',
        actor: closestChaser,
        target: owner,
        team: closestChaser.team,
        allowCoach: true,
        chance
      });
    } else if (crossedBlue && vxAttack > 21 && resolvePlayerQuoteChar(owner)) {
      qd.rushCooldownUntil = qd.elapsed + 4.0;
      triggerQuoteEvent(state, {
        tag: 'rush',
        actor: owner,
        allowCoach: false,
        chance: 0.38
      });
    }
  }
}
