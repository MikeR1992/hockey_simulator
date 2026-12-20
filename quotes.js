// ============================================================================
// quotes.js — Contextual On-Ice LOTR Character Voice Quote Director
// ============================================================================
// Plays authentic Lord of the Rings character audio quotes (`sounds/quotes/...`)
// contextually during gameplay for characters actually participating in the
// current match (on-ice skaters & goalies, bench coaches, active referees, and
// Bree officials/villagers).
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

// Complete catalog of all 176 LOTR character sound files grouped by character
// and tagged with gameplay contexts and optional matchup/situational boosts.
export const CHARACTER_QUOTE_CATALOG = {
  aragorn: [
    { file: 'aragorn/you-cannot-wield-it.mp3', tags: ['steal_attempt', 'takeaway'], weight: 1.4 },
    { file: 'aragorn/that-is-no-trinket-you-carry.mp3', tags: ['steal_attempt', 'takeaway'], weight: 1.25 },
    { file: 'aragorn/i-know-what-hunts-you.mp3', tags: ['steal_attempt', 'forecheck'], weight: 1.15 },
    { file: 'aragorn/but-that-will-not-save-you.mp3', tags: ['takeaway', 'hit_delivered', 'slapshot'], weight: 1.25 },
    { file: 'aragorn/are-you-frightened.mp3', tags: ['hit_delivered', 'steal_attempt'], weight: 1.25 },
    { file: 'aragorn/not-nearly-frightened-enough.mp3', tags: ['hit_delivered', 'takeaway'], weight: 1.25 },
    { file: 'aragorn/i-suggest-you-take-some-rest-and-recover-your-strength-master-dwarf.mp3', tags: ['hit_delivered'], vsRace: 'dwarf', allowFallback: true, weight: 1.5 },
    { file: 'aragorn/elendil.mp3', tags: ['slapshot', 'goal_scored', 'rush'], weight: 1.45 },
    { file: 'aragorn/move-your-feet.mp3', tags: ['rush', 'pass', 'faceoff'], weight: 1.3 },
    { file: 'aragorn/run.mp3', tags: ['rush', 'big_ben'], weight: 1.2 },
    { file: 'aragorn/i-can-avoid-being-seen-if-i-wish.mp3', tags: ['rush', 'deke'], weight: 1.2 },
    { file: 'aragorn/but-to-disappear-entirely-that-is-a-rare-gift.mp3', tags: ['rush', 'deke', 'ring_dudes'], weight: 1.05 },
    { file: 'aragorn/i-m-going-to-have-a-look-around.mp3', tags: ['faceoff', 'rush'], weight: 1.0 },
    { file: 'aragorn/i-swore-to-protect-you.mp3', tags: ['defensive_stop', 'big_save', 'pass'], weight: 1.2 },
    { file: 'aragorn/if-by-my-life-or-death-i-can-protect-you.mp3', tags: ['defensive_stop', 'faceoff'], weight: 1.1 },
    { file: 'aragorn/not-if-we-hold-true-to-each-other.mp3', tags: ['goal_conceded', 'faceoff'], weight: 1.2 },
    { file: 'aragorn/i-would-have-gone-with-you-to-the-end.mp3', tags: ['goal_scored', 'goal_conceded'], weight: 1.05 },
    { file: 'aragorn/i-do-not-know-what-strength-is-in-my-blood.mp3', tags: ['goal_conceded', 'penalty_committed'], weight: 1.0 },
    { file: 'aragorn/i-do-not-want-that-power.mp3', tags: ['penalty_committed', 'close_call'], weight: 1.05 },
    { file: 'aragorn/oh-no.mp3', tags: ['hit_taken', 'goal_conceded', 'close_call', 'big_ben'], weight: 1.2 },
    { file: 'aragorn/same-weakness.mp3', tags: ['hit_taken', 'goal_conceded', 'penalty_committed'], weight: 1.05 },
    { file: 'aragorn/boromir.mp3', tags: ['pass', 'goal_scored', 'shatter', 'hit_taken'], withChar: 'boromir', allowFallback: false, weight: 2.2 },
    { file: 'aragorn/this-is-beyond-my-skill-to-heal.mp3', tags: ['shatter', 'villager_sub', 'major_brawl'], weight: 1.6 },
    { file: 'aragorn/he-needs-elvish-medicine.mp3', tags: ['shatter', 'villager_sub', 'healed_return'], weight: 1.65 }
  ],

  bilbo: [
    { file: 'bilbo/it-s-mine-i-found-it-it-came-to-me.mp3', tags: ['steal_attempt', 'takeaway'], weight: 1.55 },
    { file: 'bilbo/it-came-to-me.mp3', tags: ['takeaway', 'pass_receive', 'goal_scored'], weight: 1.4 },
    { file: 'bilbo/it-could-have-been-mine.mp3', tags: ['close_call', 'steal_attempt'], weight: 1.45 },
    { file: 'bilbo/did-you-see-their-faces.mp3', tags: ['goal_scored', 'takeaway', 'deke'], weight: 1.4 },
    { file: 'bilbo/and-it-s-times-like-that-my-lad-when-you-have-to-be-extra-careful.mp3', tags: ['close_call', 'defensive_stop', 'big_save'], weight: 1.2 },
    { file: 'bilbo/never-giving-me-a-moment-s-peace.mp3', tags: ['hit_taken', 'ring_dudes', 'penalty_committed'], weight: 1.35 },
    { file: 'bilbo/but-age-it-seems-has-finally-caught-up-with-me.mp3', tags: ['hit_taken', 'goal_conceded'], weight: 1.3 },
    { file: 'bilbo/well-if-i-m-angry-it-s-your-fault.mp3', tags: ['penalty_committed', 'hit_delivered', 'major_brawl'], weight: 1.45 },
    { file: 'bilbo/and-i-don-t-expect-i-shall-return.mp3', tags: ['penalty_committed', 'shatter'], weight: 1.35 }
  ],

  boromir: [
    { file: 'boromir/it-should-be-mine.mp3', tags: ['steal_attempt', 'takeaway'], weight: 2.2 },
    { file: 'boromir/give-it-to-me.mp3', tags: ['steal_attempt', 'takeaway', 'pass'], weight: 1.85 },
    { file: 'boromir/i-am-no-thief.mp3', tags: ['takeaway', 'penalty_committed'], weight: 1.45 },
    { file: 'boromir/what-chance-do-you-think-you-have.mp3', tags: ['steal_attempt', 'hit_delivered'], weight: 1.35 },
    { file: 'boromir/i-see-your-mind.mp3', tags: ['steal_attempt', 'takeaway', 'defensive_stop'], weight: 1.3 },
    { file: 'boromir/now-get-out-of-here-get-out.mp3', tags: ['hit_delivered', 'defensive_stop'], weight: 1.45 },
    { file: 'boromir/get-out.mp3', tags: ['hit_delivered', 'defensive_stop'], weight: 1.35 },
    { file: 'boromir/and-you-will-beg-for-death-before-the-end.mp3', tags: ['hit_delivered', 'major_brawl'], weight: 1.25 },
    { file: 'boromir/you-are-afraid.mp3', tags: ['hit_delivered', 'steal_attempt'], weight: 1.3 },
    { file: 'boromir/you-fool.mp3', tags: ['hit_delivered', 'takeaway', 'penalty_committed'], weight: 1.3 },
    { file: 'boromir/i-care-not.mp3', tags: ['hit_delivered', 'penalty_committed'], weight: 1.2 },
    { file: 'boromir/all-your-life-you-have-hidden-in-the-shadows.mp3', tags: ['hit_delivered', 'steal_attempt'], vsChar: 'aragorn', allowFallback: true, weight: 1.3 },
    { file: 'boromir/and-what-would-a-ranger-know-of-this-matter.mp3', tags: ['hit_delivered', 'steal_attempt'], vsChar: 'aragorn', allowFallback: true, weight: 1.35 },
    { file: 'boromir/gondor-will-see-it-done.mp3', tags: ['goal_scored', 'slapshot', 'rush'], weight: 1.6 },
    { file: 'boromir/by-the-clear-ringing-of-silver-trumpets.mp3', tags: ['goal_scored'], weight: 1.55 },
    { file: 'boromir/he-looks-to-me-to-make-things-right-and-i-would-do-it.mp3', tags: ['goal_scored', 'slapshot', 'rush'], weight: 1.3 },
    { file: 'boromir/i-like-the-crossing-even-more-dangerous.mp3', tags: ['rush', 'deke'], weight: 1.35 },
    { file: 'boromir/they-will-find-you.mp3', tags: ['forecheck', 'steal_attempt', 'rush'], weight: 1.15 },
    { file: 'boromir/none-of-us-should-wander-alone.mp3', tags: ['pass', 'rush'], weight: 1.15 },
    { file: 'boromir/so-much-depends-on-you.mp3', tags: ['pass', 'big_save', 'healed_return'], weight: 1.2 },
    { file: 'boromir/you-carry-the-fates-of-us-all-little-one.mp3', tags: ['pass', 'big_save'], vsRace: 'hobbit', allowFallback: true, weight: 1.4 },
    { file: 'boromir/aragorn.mp3', tags: ['pass', 'goal_scored'], withChar: 'aragorn', allowFallback: false, weight: 2.1 },
    { file: 'boromir/are-your-lands-kept-safe.mp3', tags: ['defensive_stop', 'big_save'], weight: 1.2 },
    { file: 'boromir/i-ask-only-for-the-strength-to-defend-my-people.mp3', tags: ['defensive_stop', 'faceoff', 'slapshot'], weight: 1.2 },
    { file: 'boromir/it-is-not-your-save-by-unhappy-chance.mp3', tags: ['close_call', 'big_save', 'steal_attempt'], weight: 1.25 },
    { file: 'boromir/but-i-cannot-see-it.mp3', tags: ['close_call', 'goal_conceded'], weight: 1.15 },
    { file: 'boromir/i-did-not-see-it.mp3', tags: ['goal_conceded', 'close_call', 'hit_taken'], weight: 1.25 },
    { file: 'boromir/give-them-a-moment-for-pity-s-sake.mp3', tags: ['hit_taken', 'shatter', 'goal_conceded'], weight: 1.35 },
    { file: 'boromir/i-will-find-no-rest-here.mp3', tags: ['hit_taken', 'penalty_committed'], weight: 1.15 },
    { file: 'boromir/you-sure-you-do-not-suffer-needlessly.mp3', tags: ['hit_delivered', 'hit_taken'], weight: 1.1 },
    { file: 'boromir/you-suffer-i-see-it-day-by-day.mp3', tags: ['shatter', 'hit_delivered'], weight: 1.2 },
    { file: 'boromir/what-have-i-done.mp3', tags: ['penalty_committed', 'wizard_lightning'], weight: 1.65 },
    { file: 'boromir/forgive-me.mp3', tags: ['penalty_committed', 'goal_conceded'], weight: 1.45 },
    { file: 'boromir/if-this-is-indeed-the-will-of-the-council.mp3', tags: ['penalty_committed', 'faceoff'], weight: 1.2 },
    { file: 'boromir/as-you-wish.mp3', tags: ['penalty_committed', 'pass', 'faceoff'], weight: 1.15 },
    { file: 'boromir/it-is-folly.mp3', tags: ['penalty_committed', 'goal_conceded'], weight: 1.25 },
    { file: 'boromir/not-with-10-000-men-could-you-do-this-it-is-folly.mp3', tags: ['goal_conceded', 'penalty_committed'], weight: 1.25 },
    { file: 'boromir/have-you-so-little-faith-in-your-own-people.mp3', tags: ['penalty_committed', 'goal_conceded'], weight: 1.15 },
    { file: 'boromir/you-will-betray-us.mp3', tags: ['penalty_committed', 'takeaway'], weight: 1.1 },
    { file: 'boromir/i-know-why-you-seek-solitude.mp3', tags: ['penalty_committed', 'forecheck'], weight: 1.0 },
    { file: 'boromir/and-my-city-to-ruin.mp3', tags: ['goal_conceded'], weight: 1.35 },
    { file: 'boromir/and-our-people-lose-faith.mp3', tags: ['goal_conceded'], weight: 1.25 },
    { file: 'boromir/it-is-long-since-we-had-any-hope.mp3', tags: ['goal_conceded'], weight: 1.2 },
    { file: 'boromir/we-should-never-have-come-here.mp3', tags: ['goal_conceded', 'big_ben'], weight: 1.3 },
    { file: 'boromir/then-you-did-what-i-could-not.mp3', tags: ['goal_scored', 'goal_conceded'], weight: 1.15 },
    { file: 'boromir/it-is-over.mp3', tags: ['goal_scored', 'goal_conceded'], weight: 1.25 },
    { file: 'boromir/it-is-a-strange-fate-that-we-should-suffer-so-much-fear-and-doubt.mp3', tags: ['goal_conceded', 'faceoff'], weight: 1.0 },
    { file: 'boromir/but-to-let-that-fear-drive-us-to-destroy-what-hope-we-have-don-t-you-see-that-is-madness.mp3', tags: ['goal_conceded'], weight: 0.95 },
    { file: 'boromir/but-you-will-not-see-that.mp3', tags: ['goal_scored', 'takeaway'], weight: 1.15 },
    { file: 'boromir/they-have-a-cave-troll.mp3', tags: ['big_ben', 'major_brawl'], weight: 2.8 },
    { file: 'boromir/what-is-this-new-devilry.mp3', tags: ['ring_dudes', 'big_ben', 'wizard_lightning'], weight: 2.1 },
    { file: 'boromir/and-all-the-halflings.mp3', tags: ['ring_dudes'], vsRace: 'hobbit', allowFallback: true, weight: 1.65 },
    { file: 'boromir/this-will-be-the-death-of-the-hobbits.mp3', tags: ['ring_dudes', 'shatter', 'hit_delivered'], vsRace: 'hobbit', allowFallback: true, weight: 1.6 },
    { file: 'boromir/and-if-he-alerts-the-enemy-to-our-whereabouts.mp3', tags: ['ring_dudes', 'takeaway'], weight: 1.1 }
  ],

  bree_guard: [
    { file: 'bree_guard/can-t-be-too-careful.mp3', tags: ['defensive_stop', 'big_save', 'steal_attempt', 'faceoff'], weight: 1.35 },
    { file: 'bree_guard/all-right-young-sir-i-meant-no-offense.mp3', tags: ['penalty_committed', 'hit_taken', 'villager_sub'], weight: 1.45 }
  ],

  elrond: [
    { file: 'elrond/destroy-it.mp3', tags: ['slapshot', 'steal_attempt', 'takeaway', 'goal_scored'], weight: 1.65 },
    { file: 'elrond/a-scattered-divided-leaderless.mp3', tags: ['goal_conceded', 'penalty_committed', 'ring_dudes'], weight: 1.35 }
  ],

  frodo: [
    { file: 'frodo/i-will-take-it.mp3', tags: ['steal_attempt', 'takeaway', 'faceoff'], weight: 1.75 },
    { file: 'frodo/take-it.mp3', tags: ['pass'], weight: 1.6 },
    { file: 'frodo/i-m-giving-it-to-you.mp3', tags: ['pass'], weight: 1.55 },
    { file: 'frodo/go.mp3', tags: ['rush', 'pass'], weight: 1.45 },
    { file: 'frodo/quick.mp3', tags: ['rush', 'pass', 'steal_attempt'], weight: 1.4 },
    { file: 'frodo/come-on-1.mp3', tags: ['rush', 'goal_scored', 'faceoff'], weight: 1.35 },
    { file: 'frodo/then-i-know-what-i-must-do.mp3', tags: ['rush', 'slapshot', 'faceoff'], weight: 1.3 },
    { file: 'frodo/we-did-what-we-set-out-to-do.mp3', tags: ['goal_scored'], weight: 1.65 },
    { file: 'frodo/get-off-the-road.mp3', tags: ['hit_delivered', 'defensive_stop', 'big_ben'], weight: 1.45 },
    { file: 'frodo/stay-away.mp3', tags: ['hit_delivered', 'defensive_stop', 'steal_attempt'], weight: 1.35 },
    { file: 'frodo/i-m-all-right-i-m-not-hurt.mp3', tags: ['hit_taken', 'healed_return'], weight: 1.65 },
    { file: 'frodo/excuse-me.mp3', tags: ['hit_taken', 'hit_delivered', 'deke'], weight: 1.3 },
    { file: 'frodo/can-you-protect-me-from-yourself.mp3', tags: ['hit_taken', 'steal_attempt'], weight: 1.2 },
    { file: 'frodo/what-are-you-doing.mp3', tags: ['penalty_committed', 'hit_taken', 'ring_dudes'], weight: 1.4 },
    { file: 'frodo/i-don-t-understand.mp3', tags: ['penalty_committed', 'goal_conceded', 'wizard_lightning'], weight: 1.25 },
    { file: 'frodo/i-m-afraid-to-do-it.mp3', tags: ['penalty_committed', 'close_call'], weight: 1.15 },
    { file: 'frodo/and-it-would-seem-like-wisdom-but-for-the-warning-in-my-heart.mp3', tags: ['faceoff', 'penalty_committed'], weight: 1.05 },
    { file: 'frodo/i-wish-none-of-this-had-happened.mp3', tags: ['goal_conceded', 'shatter', 'big_ben'], weight: 1.45 },
    { file: 'frodo/nooo.mp3', tags: ['goal_conceded', 'shatter', 'close_call'], weight: 1.5 },
    { file: 'frodo/aragorn-aragorn.mp3', tags: ['pass', 'hit_taken'], withChar: 'aragorn', allowFallback: false, weight: 2.0 },
    { file: 'frodo/gandalf.mp3', tags: ['wizard_lightning', 'hit_taken', 'shatter'], withChar: 'gandalf', allowFallback: false, weight: 1.9 },
    { file: 'frodo/gandalf-1.mp3', tags: ['wizard_lightning', 'penalty_committed'], withChar: 'gandalf', allowFallback: false, weight: 1.9 }
  ],

  galadriel: [
    { file: 'galadriel/and-if-you-do-not-find-a-way.mp3', tags: ['goal_conceded', 'penalty_committed', 'faceoff', 'close_call'], weight: 1.5 }
  ],

  gandalf: [
    { file: 'gandalf/do-not-take-me-for-some-conjurer-of-cheap-tricks.mp3', tags: ['wizard_lightning', 'penalty_committed', 'major_brawl'], weight: 2.0 },
    { file: 'gandalf/there-s-no-need-to-get-angry.mp3', tags: ['penalty_committed', 'wizard_lightning', 'major_brawl', 'hit_delivered'], weight: 1.8 },
    { file: 'gandalf/do-as-i-say.mp3', tags: ['penalty_committed', 'wizard_lightning', 'faceoff'], weight: 1.65 },
    { file: 'gandalf/i-suppose-you-think-that-was-terribly-clever.mp3', tags: ['penalty_committed', 'wizard_lightning', 'goal_scored', 'ring_dudes'], weight: 1.7 },
    { file: 'gandalf/and-i-am-allowed-a-little-peace-from-foolish-questions.mp3', tags: ['penalty_committed', 'faceoff'], weight: 1.25 },
    { file: 'gandalf/a-wizard-is-never-iate-frodo-baggins-nor-is-he-early-he-arrives-precisely-when-he-means-to.mp3', tags: ['faceoff', 'goal_scored', 'healed_return'], weight: 1.55 },
    { file: 'gandalf/good-gracious-me.mp3', tags: ['ring_dudes', 'big_ben', 'shatter', 'big_save'], weight: 1.8 },
    { file: 'gandalf/the-ground-shakes.mp3', tags: ['big_ben', 'major_brawl'], weight: 2.4 },
    { file: 'gandalf/that-wound-will-never-fully-heal.mp3', tags: ['shatter', 'villager_sub', 'hit_delivered'], weight: 1.75 },
    { file: 'gandalf/a-few-more-hours-and-you-would-have-been-beyond-our-aid.mp3', tags: ['healed_return', 'villager_sub', 'big_save'], weight: 1.75 }
  ],

  gimli: [
    { file: 'gimli/and-my-axe.mp3', tags: ['hit_delivered', 'slapshot', 'goal_scored'], weight: 1.9 },
    { file: 'gimli/let-them-come.mp3', tags: ['hit_delivered', 'defensive_stop', 'faceoff', 'ring_dudes'], weight: 1.75 },
    { file: 'gimli/and-you-know-what-this-dwarf-says-to-that.mp3', tags: ['hit_delivered', 'slapshot', 'takeaway'], weight: 1.45 },
    { file: 'gimli/i-have-the-eyes-of-a-hawk-and-the-ears-of-a-fox.mp3', tags: ['steal_attempt', 'takeaway', 'defensive_stop'], weight: 1.65 },
    { file: 'gimli/and-i-suppose-you-think-you-are-the-one-to-do-it.mp3', tags: ['steal_attempt', 'hit_delivered'], weight: 1.35 },
    { file: 'gimli/never-trust-an-elf.mp3', tags: ['hit_delivered', 'steal_attempt', 'goal_conceded'], vsRace: 'elf', allowFallback: false, weight: 2.2 },
    { file: 'gimli/an-elf-witch.mp3', tags: ['hit_delivered', 'goal_conceded', 'penalty_committed'], vsRace: 'elf', allowFallback: false, weight: 1.85 },
    { file: 'gimli/nobody-tosses-a-dwarf.mp3', tags: ['hit_taken', 'big_ben'], weight: 2.1 },
    { file: 'gimli/not-the-beard.mp3', tags: ['hit_taken', 'major_brawl', 'shatter'], weight: 1.95 },
    { file: 'gimli/recover-my.mp3', tags: ['hit_taken', 'healed_return'], weight: 1.35 },
    { file: 'gimli/and-after-that-it-gets-even-better.mp3', tags: ['goal_scored'], weight: 1.75 },
    { file: 'gimli/what-are-we-waiting-for.mp3', tags: ['faceoff', 'rush'], weight: 1.55 },
    { file: 'gimli/i-d-say-we-were-taking-the-long-way-round.mp3', tags: ['rush', 'goal_conceded'], weight: 1.25 },
    { file: 'gimli/if-anyone-was-to-ask-for-my-opinion-which-i-note-they-re-not.mp3', tags: ['penalty_committed', 'goal_conceded'], weight: 1.45 },
    { file: 'gimli/no.mp3', tags: ['goal_conceded', 'close_call', 'hit_taken'], weight: 1.25 },
    { file: 'gimli/noo.mp3', tags: ['goal_conceded', 'shatter', 'penalty_committed'], weight: 1.3 }
  ],

  legolas: [
    { file: 'legolas/i-can-feel-it.mp3', tags: ['slapshot', 'rush', 'goal_scored', 'steal_attempt'], weight: 1.55 },
    { file: 'legolas/we-must-move-on.mp3', tags: ['rush', 'pass', 'faceoff'], weight: 1.5 },
    { file: 'legolas/i-have-not-the-heart-to-tell-you.mp3', tags: ['goal_conceded', 'shatter', 'penalty_committed'], weight: 1.45 }
  ],

  lurtz: [
    { file: 'lurtz/find-the-halfling.mp3', tags: ['steal_attempt', 'hit_delivered', 'forecheck', 'rush'], vsRace: 'hobbit', allowFallback: true, weight: 1.85 }
  ],

  merry: [
    { file: 'merry/over-here.mp3', tags: ['pass', 'rush'], weight: 1.6 },
    { file: 'merry/we-re-coming-too.mp3', tags: ['rush', 'faceoff'], weight: 1.45 },
    { file: 'merry/run.mp3', tags: ['rush', 'big_ben', 'ring_dudes'], weight: 1.4 },
    { file: 'merry/that-was-good.mp3', tags: ['goal_scored', 'big_save', 'takeaway'], weight: 1.65 },
    { file: 'merry/get-down.mp3', tags: ['big_save', 'slapshot', 'big_ben', 'hit_taken'], weight: 1.5 },
    { file: 'merry/i-think-i-ve-broken-something.mp3', tags: ['hit_taken', 'shatter'], weight: 1.9 },
    { file: 'merry/he-s-clearly-overreacting.mp3', tags: ['penalty_committed', 'wizard_lightning', 'major_brawl'], weight: 1.75 },
    { file: 'merry/what-was-that.mp3', tags: ['big_ben', 'ring_dudes', 'close_call', 'wizard_lightning'], weight: 1.65 }
  ],

  pippin: [
    { file: 'pippin/let-s-get-another-one.mp3', tags: ['goal_scored'], weight: 1.95 },
    { file: 'pippin/great.mp3', tags: ['goal_scored', 'takeaway', 'big_save'], weight: 1.5 },
    { file: 'pippin/that-s-nice.mp3', tags: ['goal_scored', 'pass', 'big_save'], weight: 1.45 },
    { file: 'pippin/come-on.mp3', tags: ['rush', 'faceoff', 'steal_attempt'], weight: 1.5 },
    { file: 'pippin/oh-that-was-close.mp3', tags: ['close_call', 'big_save'], weight: 1.9 },
    { file: 'pippin/what-is-going-on.mp3', tags: ['big_ben', 'ring_dudes', 'major_brawl', 'wizard_lightning'], weight: 1.85 },
    { file: 'pippin/this-was-your-idea.mp3', tags: ['goal_conceded', 'penalty_committed', 'hit_taken'], weight: 1.55 },
    { file: 'pippin/anyway-you-need-people-of-intelligence-on-this-sort-of.mp3', tags: ['penalty_committed', 'faceoff', 'goal_conceded'], weight: 1.35 }
  ],

  sam: [
    { file: 'sam/back-you-devils.mp3', tags: ['big_save', 'defensive_stop', 'hit_delivered', 'ring_dudes'], weight: 1.9 },
    { file: 'sam/don-t-you-lose-him-samwise-gamgee-and-i-don-t-mean-to.mp3', tags: ['big_save', 'defensive_stop', 'steal_attempt'], weight: 1.65 },
    { file: 'sam/i-m-here-to-help-you.mp3', tags: ['big_save', 'pass', 'defensive_stop', 'healed_return'], weight: 1.6 },
    { file: 'sam/and-i-m-coming-with-you.mp3', tags: ['rush', 'faceoff'], weight: 1.45 },
    { file: 'sam/i-don-t-think-i-m-getting-the-hang-of-this.mp3', tags: ['goal_conceded', 'hit_taken', 'penalty_committed'], weight: 1.75 }
  ],

  saruman: [
    { file: 'saruman/so-you-have-chosen-death.mp3', tags: ['wizard_lightning', 'major_brawl', 'penalty_committed', 'shatter'], weight: 2.0 },
    { file: 'saruman/but-you-have-elected-the-way-of-pain.mp3', tags: ['wizard_lightning', 'penalty_committed', 'hit_delivered', 'shatter'], weight: 1.85 },
    { file: 'saruman/and-kill-the-one-who-carries-it.mp3', tags: ['steal_attempt', 'forecheck', 'hit_delivered'], weight: 1.6 },
    { file: 'saruman/kill-the-others.mp3', tags: ['major_brawl', 'hit_delivered', 'ring_dudes'], weight: 1.55 },
    { file: 'saruman/you-do-not-know-pain-you-do-not-know-fear.mp3', tags: ['faceoff', 'hit_delivered', 'rush'], weight: 1.5 },
    { file: 'saruman/and-yet-you-did-not-have-the-wit-to-see-it.mp3', tags: ['goal_scored', 'takeaway'], weight: 1.6 },
    { file: 'saruman/i-gave-you-the-chance.mp3', tags: ['goal_scored', 'penalty_committed'], weight: 1.5 },
    { file: 'saruman/we-have-work-to-do.mp3', tags: ['goal_conceded', 'faceoff'], weight: 1.5 },
    { file: 'saruman/the-hour-is-later-than-you-think.mp3', tags: ['goal_conceded', 'faceoff'], weight: 1.45 },
    { file: 'saruman/and-if-that-fails-where-then-will-you-go.mp3', tags: ['goal_conceded', 'close_call'], weight: 1.35 }
  ],

  sauron: [
    { file: 'sauron/i-see-you.mp3', tags: ['steal_attempt', 'takeaway', 'big_save', 'goal_scored', 'forecheck'], weight: 1.65 }
  ]
};

const MAJOR_EVENT_TAGS = new Set([
  'goal_scored',
  'goal_conceded',
  'wizard_lightning',
  'penalty_committed',
  'major_brawl',
  'big_ben',
  'ring_dudes',
  'shatter',
  'healed_return',
  'villager_sub'
]);

const INTERRUPT_EVENT_TAGS = new Set([
  'goal_scored',
  'wizard_lightning',
  'big_ben',
  'shatter',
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

  // Active on-ice referee crew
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

function chooseClipForCharacter(qd, char, tag, context, participants) {
  const pool = CHARACTER_QUOTE_CATALOG[char];
  if (!pool || pool.length === 0) return null;

  const targetChar = context.target ? resolvePlayerQuoteChar(context.target) : (context.targetChar || null);
  const targetRace = String((context.target && context.target.race) || context.targetRace || '').toLowerCase();
  const partnerChar = context.partner ? resolvePlayerQuoteChar(context.partner) : (context.partnerChar || null);

  const candidates = [];
  for (const item of pool) {
    if (!item.tags.includes(tag)) continue;

    let w = item.weight || 1.0;

    if (item.withChar) {
      const presentOnSameSide =
        partnerChar === item.withChar ||
        targetChar === item.withChar ||
        (participants.has(item.withChar) &&
          (!context.team || participants.get(item.withChar).some(e => !e.team || e.team === context.team)));
      if (partnerChar === item.withChar || targetChar === item.withChar) {
        w *= 2.4;
      } else if (presentOnSameSide) {
        w *= 1.15;
      } else if (!item.allowFallback) {
        continue;
      } else {
        w *= 0.35;
      }
    }

    if (item.vsChar) {
      if (targetChar === item.vsChar) {
        w *= 2.5;
      } else if (participants.has(item.vsChar)) {
        w *= 1.15;
      } else if (!item.allowFallback) {
        continue;
      } else {
        w *= 0.45;
      }
    }

    if (item.vsRace) {
      if (targetRace === item.vsRace) {
        w *= 2.35;
      } else if (!item.allowFallback) {
        continue;
      } else {
        w *= 0.55;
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

/**
 * Trigger a contextual LOTR character audio quote for an on-ice event.
 *
 * @param {object} state - Active game state
 * @param {object} ev - Event descriptor:
 *   {
 *     tag: string,            // e.g. 'steal_attempt', 'takeaway', 'hit_delivered', 'goal_scored', ...
 *     actor?: object,         // Primary skater/goalie performing or experiencing the event
 *     target?: object,        // Opposing or receiving skater (for matchup-specific lines)
 *     partner?: object,       // Teammate (e.g., pass target or assist)
 *     team?: 'left'|'right',  // Relevant team side (for bench coach / teammate reaction)
 *     allowCoach?: boolean,   // Allow team's bench coach to react
 *     allowReferee?: boolean, // Allow active referee to make the call
 *     allowAnyPresent?: boolean, // Allow any present character on the ice to react (e.g. Big Ben / RingDudes)
 *     chance?: number,        // Optional probability gate (0..1)
 *     force?: boolean         // Bypass routine probability/cooldown for tests or marquee events
 *   }
 */
export function triggerQuoteEvent(state, ev) {
  if (!state || !ev || !ev.tag) return false;
  if (!state.sfx || typeof state.sfx.playQuoteClip !== 'function') return false;

  const qd = ensureQuoteDirectorState(state);
  const tag = ev.tag;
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

  // Build ordered candidate speakers for this specific event
  const speakerOptions = [];
  const pushSpeaker = (char, x, team, priorityWeight = 1.0) => {
    if (!char || !participants.has(char)) return;
    if (!ev.force && (qd.charCooldownUntil[char] || 0) > now) return;
    speakerOptions.push({ char, x, team, priorityWeight });
  };

  // 1. Direct actor (skater/goalie who stole the puck, threw the hit, took the hit, scored, saved, etc.)
  if (ev.actor) {
    const actorChar = resolvePlayerQuoteChar(ev.actor);
    if (actorChar) {
      pushSpeaker(actorChar, ev.actor.x, ev.actor.team, 3.0);
    }
  }

  // 2. Active referee on penalty / wizard lightning / brawl / faceoff calls
  if (ev.allowReferee || tag === 'wizard_lightning') {
    for (const [ch, list] of participants.entries()) {
      const refEntry = list.find(e => e.role === 'referee');
      if (refEntry) {
        pushSpeaker(ch, refEntry.x, null, tag === 'wizard_lightning' ? 3.5 : 2.1);
      }
    }
  }

  // 3. Bench coach for the relevant side
  const coachSide = ev.team || (ev.actor && ev.actor.team) || null;
  if (ev.allowCoach !== false && coachSide) {
    for (const [ch, list] of participants.entries()) {
      const coachEntry = list.find(e => e.role === 'coach' && e.team === coachSide);
      if (coachEntry) {
        pushSpeaker(ch, coachEntry.x, coachSide, isMajor ? 1.55 : 0.85);
      }
    }
  }

  // 4. Teammates or arena-wide witnesses for goals, Big Ben, RingDudes, shatters, etc.
  if (ev.allowAnyPresent || isMajor) {
    for (const [ch, list] of participants.entries()) {
      if (speakerOptions.some(s => s.char === ch)) continue;
      const matching = coachSide
        ? list.find(e => !e.team || e.team === coachSide)
        : list[0];
      if (matching) {
        pushSpeaker(ch, matching.x, matching.team, tag === 'big_ben' && ch === 'boromir' ? 3.8 : 1.1);
      }
    }
  }

  if (speakerOptions.length === 0) return false;

  // Score each candidate speaker by whether they actually have a matching contextual clip
  const viable = [];
  for (const sp of speakerOptions) {
    const clip = chooseClipForCharacter(
      qd,
      sp.char,
      tag,
      {
        target: ev.target || null,
        targetRace: ev.targetRace || (ev.target && ev.target.race) || '',
        partner: ev.partner || null,
        team: sp.team || coachSide
      },
      participants
    );
    if (clip) {
      viable.push({ ...sp, clip });
    }
  }

  if (viable.length === 0) return false;

  // Weighted pick favoring the direct actor while allowing occasional coach/referee reactions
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
  state._lastPlayedQuote = { clip: pick.clip, char: pick.char, tag, at: now };
  return true;
}

/**
 * Per-tick ambient contextual watcher called from `stepSimulation` in `physics.js`.
 * Detects slapshot windups, crisp passes to named teammates, breakaways/odd-man rushes,
 * forecheck pressure ("It should be mine!" / "Find the Halfling!"), and opening faceoffs.
 */
export function stepAmbientQuotes(state, dt) {
  if (!state || !state.sfx || typeof state.sfx.playQuoteClip !== 'function') return;
  const qd = ensureQuoteDirectorState(state);
  qd.elapsed += Math.max(0, Number(dt) || 0);

  if (state.phase === 'faceoff') {
    const fKey = `${state.period}:${Math.round(state.clock || 0)}`;
    if (qd.faceoffSpokenPeriodKey !== fKey && (state.phaseTimer || 0) > 0.55) {
      qd.faceoffSpokenPeriodKey = fKey;
      // Opening draw of period or clutch late-game draw
      const isOpeningOrClutch = Math.abs((state.clock || 0) - (state.periodDuration || 1200)) < 5 || (state.clock || 0) <= 150;
      if (isOpeningOrClutch) {
        triggerQuoteEvent(state, {
          tag: 'faceoff',
          allowReferee: true,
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
        // Boost chance when passing directly to a lore companion (e.g. Boromir -> Aragorn!)
        const lorePair = (resolvePlayerQuoteChar(passer) === 'boromir' && receiverChar === 'aragorn') ||
                         (resolvePlayerQuoteChar(passer) === 'frodo' && receiverChar === 'aragorn');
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

    // Hungry defender/forechecker closing within stick reach to strip the puck ("It should be mine!")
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
        tag: 'steal_attempt',
        actor: closestChaser,
        target: owner,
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
