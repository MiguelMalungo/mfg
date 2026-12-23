// Written by tools/ahead.mjs, not by hand: the files each place of the story asks for (see src/ahead.js).
// open: waited for before it opens; along: asked for then, not waited for; later: while he is in it; song: its level's.
// ['tall', file]: only on a screen taller than wide; ['wide', file]: only on one that is not.
export const LIST = {
  hall: {
    open: ['assets/places/hall.json', 'assets/places/hall.glb', 'assets/paintings/hall.jpg', 'assets/living/hall-flow.jpg', 'assets/living/hall-map.jpg', 'assets/hero/robe.glb', 'assets/cast/cast.json', 'assets/cast/bird_a_glide.png', 'assets/cast/folk_nurse_a_offer.glb', 'assets/cast/bird_a_up.png', 'assets/cast/bird_a_down.png', 'assets/cast/bird_a_mid.png', 'assets/cast/bird_a_flap.png', 'src/scenes/robe.js', 'assets/cast/bird_a_far.png', 'src/scenes/kit.js', 'src/scenes/plate.js', 'src/scenes/lines.js', 'src/scenes/robe/ink.js', 'src/scenes/sound.js', 'assets/cast/folk_nurse_b.glb', 'src/scenes/robe/cut/robe-runs.png'],
    along: [],
    later: ['assets/cast/folk_nurse_a_given.glb', 'assets/hero/load.glb'],
    song: ['assets/music/chrysalis-room/beat.m4a', 'assets/music/chrysalis-room/ground.m4a', 'assets/music/chrysalis-room/voice.m4a'],
  },
  hallend: {
    open: ['assets/places/hallend.json', 'assets/places/hallend.glb', 'assets/paintings/hallend.jpg', 'assets/living/hallend-flow.jpg', 'assets/living/hallend-map.jpg', 'assets/hero/robe.glb', 'src/scenes/promise.js', 'src/scenes/kit.js', 'src/scenes/sound.js', 'src/scenes/promise/light.js', 'src/scenes/promise/robe.js', 'src/scenes/promise/thread.js', 'src/scenes/promise/target.js', 'src/scenes/plate.js', 'src/scenes/robe.js', 'src/scenes/lines.js', 'src/scenes/robe/ink.js', ['wide','src/scenes/robe/cut/robe-runs.png']],
    along: ['src/scenes/promise/paint/target.json', ['tall','assets/paintings/hallend-plate-phone.jpg'], 'src/scenes/promise/paint/target-light.png', 'src/scenes/promise/paint/glow.png', 'src/scenes/promise/paint/gold-thread.png', 'src/scenes/promise/paint/robe-hang.png', 'src/scenes/promise/paint/dry.png', 'src/scenes/promise/paint/gold-write.png', 'src/scenes/promise/paint/gold-flakes.png', 'src/scenes/standin/promise-drop.png', ['wide','assets/paintings/hallend-plate.jpg']],
    later: [['tall','src/scenes/robe/cut/robe-runs.png'], 'assets/hero/heart.glb'],
    song: ['assets/music/chrysalis-room/beat.m4a', 'assets/music/chrysalis-room/ground.m4a', 'assets/music/chrysalis-room/voice.m4a'],
  },
  stair: {
    open: ['assets/places/stairdown.json', 'assets/places/stairdown.glb', 'assets/paintings/stairdown.jpg', 'assets/living/stairdown-map.jpg', 'assets/living/stairdown-flow.jpg', 'assets/hero/heart.glb', 'assets/cast/cast.json', 'assets/cast/folk_guide_a.glb', 'assets/cast/folk_guide_b.glb'],
    along: [['tall','assets/hero/load.glb']],
    later: [['wide','assets/hero/load.glb']],
    song: ['assets/music/chrysalis-room/beat.m4a', 'assets/music/chrysalis-room/ground.m4a', 'assets/music/chrysalis-room/voice.m4a'],
  },
  road: {
    open: ['assets/places/road.json', 'assets/places/road.glb', 'assets/paintings/road.jpg', 'assets/living/road-flow.jpg', 'assets/living/road-map.jpg', 'assets/hero/heart.glb', 'assets/cast/cast.json', 'assets/hero/load.glb', 'assets/cast/folk_guide_a.glb', 'assets/cast/folk_guide_b.glb'],
    along: [],
    later: [],
    song: ['assets/music/the-descent/beat.m4a', 'assets/music/the-descent/ground.m4a', 'assets/music/the-descent/voice.m4a'],
  },
  maishan: {
    open: ['assets/places/maishan.json', 'assets/places/maishan.glb', 'assets/paintings/maishan.jpg', 'assets/living/maishan-map.jpg', 'assets/living/maishan-flow.jpg', 'assets/hero/heart.glb', 'assets/cast/cast.json', 'assets/hero/load.glb', 'assets/cast/folk_merchant_a.glb', 'assets/cast/folk_merchant_b.glb', 'assets/cast/folk_merchant_c.glb', 'assets/cast/folk_guide_a.glb', 'assets/cast/folk_guide_b.glb'],
    along: [],
    later: [],
    song: ['assets/music/the-descent/beat.m4a', 'assets/music/the-descent/ground.m4a', 'assets/music/the-descent/voice.m4a'],
  },
  sarbug: {
    open: ['assets/places/sarbug.json', 'assets/places/sarbug.glb', 'assets/paintings/sarbug.jpg', 'assets/living/sarbug-flow.jpg', 'assets/living/sarbug-map.jpg', 'assets/hero/heart.glb', 'assets/cast/cast.json', 'assets/hero/load.glb', 'assets/cast/folk_guide_a.glb', 'assets/cast/folk_guide_b.glb', 'src/sleepers/chase.js', 'src/sleepers/bottles.js', 'src/sleepers/sleepers.js', 'assets/chasers/sleeper.json', 'assets/chasers/fastcrawl.glb', 'assets/chasers/crawl.glb', 'assets/chasers/walk.glb', 'assets/chasers/run.glb', 'assets/chasers/villagers.glb'],
    along: [],
    later: [],
    song: ['assets/music/the-descent/beat.m4a', 'assets/music/the-descent/ground.m4a', 'assets/music/the-descent/voice.m4a'],
  },
  egypt: {
    open: ['assets/places/egypt.json', 'assets/places/egypt.glb', 'assets/paintings/egypt.jpg', 'assets/living/egypt-flow.jpg', 'assets/living/egypt-map.jpg', 'assets/paintings/egypt_night.jpg', 'assets/hero/heart.glb', 'assets/cast/cast.json', 'assets/cast/folk_townsfolk_a.glb', 'assets/cast/folk_townsfolk_e.glb', 'assets/cast/folk_townsfolk_c.glb', 'assets/cast/folk_townsfolk_d.glb', 'assets/cast/folk_servant_a.glb', 'assets/cast/folk_servant_b.glb', 'assets/cast/folk_kinsman_b_lamp.glb', 'assets/paint/bark.jpg', 'assets/cast/folk_townsfolk_b.glb'],
    along: [],
    later: ['assets/chasers/sleeper.json', 'assets/chasers/fastcrawl.glb', 'assets/chasers/crawl.glb', 'assets/chasers/run.glb', 'assets/chasers/walk.glb', 'assets/chasers/villagers.glb', 'assets/cast/folk_kinsman_b_load.glb', 'assets/hero/dress.glb'],
    song: ['assets/music/the-watch-that-stops/beat.m4a', 'assets/music/the-watch-that-stops/ground.m4a', 'assets/music/the-watch-that-stops/voice.m4a'],
  },
  court: {
    open: ['assets/places/court.json', 'assets/places/court.glb', 'assets/paintings/court.jpg', 'assets/living/court-flow.jpg', 'assets/living/court-map.jpg', 'assets/paintings/court_night.jpg', 'assets/hero/dress.glb', 'assets/hero/heart.glb', 'assets/cast/cast.json', 'assets/cast/folk_kinsman_b.glb', 'assets/paint/bark.jpg', 'assets/cast/king_shadow_seated.png', 'assets/cast/king_shadow_seated_shadow.png'],
    along: [],
    later: ['src/scenes/court.js', 'src/scenes/kit.js', 'src/scenes/lines.js', 'src/scenes/sound.js', 'src/scenes/court/ink.js', 'src/scenes/plate.js', 'src/scenes/veil.js', 'src/scenes/standin/court-dishes.png', 'src/scenes/standin/court-mat.png', 'src/scenes/court/table.png', 'src/scenes/court/t_feast.png', 'src/scenes/court/t_plates_e.png', 'src/scenes/court/t_glow.png', 'src/scenes/court/t_stones.png', 'assets/cast/folk_servant_a_court.glb', 'src/scenes/court/paint/feast-plate.jpg', 'src/scenes/court/t_plates.png'],
    song: ['assets/music/the-watch-that-stops/beat.m4a', 'assets/music/the-watch-that-stops/ground.m4a', 'assets/music/the-watch-that-stops/voice.m4a'],
  },
  east: {
    open: ['assets/places/east.json', 'assets/places/east.glb', 'assets/paintings/east.jpg', 'assets/living/east-flow.jpg', 'assets/living/east-map.jpg', 'assets/hero/heart.glb', 'assets/cast/cast.json', 'assets/cast/folk_king_east_a.glb', 'assets/cast/folk_king_east_b.glb', 'assets/cast/folk_king_east_c.glb', 'assets/cast/folk_king_east_d.glb', 'assets/cast/folk_king_east_e.glb', 'assets/cast/folk_king_east_f.glb', 'assets/cast/folk_noble_a.glb', 'assets/cast/folk_noble_b.glb', 'assets/cast/letter.glb'],
    along: [],
    later: ['src/scenes/flight.js', 'src/scenes/flight/paint.js', 'src/scenes/flight/land.js', 'src/scenes/flight/eagle.js', 'src/scenes/flight/hands.js', 'src/scenes/flight/drops.js', 'src/scenes/flight/ink.js', 'assets/paint/far.jpg', 'assets/paint/near.jpg', 'src/scenes/standin/flight-blot-0.png', 'src/scenes/standin/flight-blot-1.png', 'src/scenes/standin/flight-blot-2.png', 'src/scenes/standin/flight-blot-3.png', 'src/scenes/standin/flight-arm-0.png', 'src/scenes/standin/flight-arm-1.png', 'src/scenes/standin/flight-arm-2.png', 'src/scenes/standin/flight-arm-3.png', 'src/scenes/standin/flight-arm-4.png', 'src/scenes/standin/flight-arm-5.png', 'src/scenes/standin/flight-arm-6.png', 'src/scenes/standin/flight-arm-7.png', 'src/scenes/flight/ink/bloom-0.png', 'src/scenes/flight/ink/bloom-1.png', 'src/scenes/flight/ink/ring.png', 'src/scenes/flight/ink/spray-0.png', 'src/scenes/flight/ink/spray-1.png', 'src/scenes/flight/ink/spray-2.png', 'assets/cast/letter_a_glide.png', 'assets/cast/letter_a_wing_up.png', 'assets/cast/letter_a_wing_down.png', 'assets/cast/letter_a_letter_folded.png', 'assets/cast/letter_a_seal.png', 'src/scenes/standin/flight-strips.json', 'src/scenes/standin/flight-east-plate.jpg', 'src/scenes/standin/flight-sarbug-plate.jpg', 'src/scenes/standin/flight-sarbug-ridge.png', 'src/scenes/standin/flight-egypt-plate.jpg'],
    song: ['assets/music/the-receiver/beat.m4a', 'assets/music/the-receiver/ground.m4a', 'assets/music/the-receiver/voice.m4a'],
  },
  courtnight: {
    open: ['assets/places/court.json', 'assets/places/court.glb', 'assets/paintings/court.jpg', 'assets/living/court-flow.jpg', 'assets/living/court-map.jpg', 'assets/paintings/court_night.jpg', 'assets/hero/dress.glb', 'assets/hero/heart.glb', 'assets/cast/cast.json', 'assets/cast/folk_courtier_a.glb', 'assets/cast/folk_courtier_b.glb', 'assets/cast/folk_courtier_c.glb', 'assets/cast/folk_courtier_d.glb', 'assets/cast/folk_courtier_e.glb', 'assets/cast/folk_kinsman_a.glb', 'assets/cast/lantern_dark_stand.png', 'assets/cast/lantern_dark_stand_shadow.png', 'assets/cast/letter.glb'],
    along: [],
    later: ['src/scenes/court/t_silk.png', 'src/scenes/court/t_table.png', 'src/scenes/court/t_lantern.png', 'src/scenes/court/fleck2.png', 'src/scenes/court/fleck3.png', 'src/scenes/court/fleck4.png', 'src/scenes/court/fleck5.png', 'assets/cast/folk_kinsman_a_low.glb', 'src/scenes/court/paint/wake-plate.jpg'],
    song: ['assets/music/the-receiver/beat.m4a', 'assets/music/the-receiver/ground.m4a', 'assets/music/the-receiver/voice.m4a'],
  },
  bay: {
    open: ['assets/places/bay.json', 'assets/places/bay.glb', 'assets/paintings/bay.jpg', 'assets/living/bay-flow.jpg', 'assets/living/bay-map.jpg', 'assets/hero/heart.glb', 'assets/hero/dress.glb'],
    along: [],
    later: ['src/scenes/bay.js', 'src/scenes/standin/bay-ring.json', 'src/scenes/bay/bay4.json', 'src/scenes/bay/bay5.json', 'src/scenes/standin/bay-under.jpg', 'src/scenes/standin/bay-under-mask.png', 'src/scenes/standin/bay-ring.png', 'src/scenes/bay/pearl.png', 'src/scenes/bay/headfill.png', 'src/scenes/bay/head5.png', 'src/scenes/bay/tail5.png', 'src/scenes/bay/lid5.png', 'src/scenes/bay/stream5.png', 'src/scenes/bay/gold5.png', 'src/scenes/bay/along5.png', 'src/scenes/bay/seal5.png', 'src/scenes/bay/paint/names-plate.jpg'],
    song: ['assets/music/the-still-pond/beat.m4a', 'assets/music/the-still-pond/ground.m4a', 'assets/music/the-still-pond/voice.m4a'],
  },
  coils: {
    open: ['assets/places/coils.json', 'assets/places/coils.glb', 'assets/paintings/coils-2x.jpg', 'assets/living/coils-flow.jpg', 'assets/living/coils-map.jpg', 'assets/hero/heart.glb', 'assets/hero/dress.glb'],
    along: [],
    later: ['src/scenes/coils.js', 'src/scenes/kit.js', 'src/scenes/plate.js', 'src/scenes/veil.js', 'src/scenes/sound.js', 'src/scenes/lines.js', 'src/scenes/coils/path.js', 'src/scenes/coils/ink.js', 'src/scenes/coils/target.js', 'src/scenes/coils/paint/target.json', 'src/scenes/standin/coils-hole.png', 'src/scenes/standin/coils-matcap.png', 'src/scenes/standin/coils-sea.png', 'src/scenes/standin/coils-column.png', 'src/scenes/standin/coils-under.png', 'src/scenes/standin/coils-seamask.png', 'src/scenes/standin/coils-stroke.png', 'src/scenes/standin/coils-ripple.png', 'src/scenes/standin/coils-blot.png', 'src/scenes/standin/coils-glint.png', 'src/scenes/standin/coils-glow.png', 'src/scenes/coils/paint/target-hollow.png', 'src/scenes/coils/paint/target-light.png', 'src/scenes/coils/paint/pearl-plate.jpg', 'assets/hero/pearl.glb'],
    song: ['assets/music/the-still-pond/beat.m4a', 'assets/music/the-still-pond/ground.m4a', 'assets/music/the-still-pond/voice.m4a'],
  },
  shore: {
    open: ['assets/places/egypt.json', 'assets/places/egypt.glb', 'assets/paintings/egypt.jpg', 'assets/living/egypt-flow.jpg', 'assets/living/egypt-map.jpg', 'assets/paintings/egypt_night.jpg', 'assets/hero/dress.glb', 'assets/hero/heart.glb'],
    along: ['assets/hero/pearl.glb'],
    later: [],
    song: ['assets/music/the-tide/beat.m4a', 'assets/music/the-tide/ground.m4a', 'assets/music/the-tide/voice.m4a'],
  },
  homeroad: {
    open: ['assets/places/sarbug.json', 'assets/places/sarbug.glb', 'assets/paintings/sarbug.jpg', 'assets/living/sarbug-flow.jpg', 'assets/living/sarbug-map.jpg', 'assets/hero/heart.glb', 'assets/hero/pearl.glb', 'src/sleepers/chase.js', 'src/sleepers/sleepers.js', 'src/sleepers/bottles.js', 'assets/chasers/sleeper.json', 'assets/chasers/fastcrawl.glb', 'assets/chasers/crawl.glb', 'assets/chasers/run.glb', 'assets/chasers/walk.glb', 'assets/chasers/villagers.glb'],
    along: [],
    later: [],
    song: ['assets/music/the-tide/beat.m4a', 'assets/music/the-tide/ground.m4a', 'assets/music/the-tide/voice.m4a'],
  },
  robe: {
    open: ['assets/places/robe.json', 'assets/places/robe.glb', 'assets/paintings/robe.jpg', 'assets/living/robe-flow.jpg', 'assets/living/robe-map.jpg', 'assets/hero/heart.glb', 'assets/hero/pearl.glb'],
    along: [],
    later: ['src/scenes/robe.js', 'src/scenes/robe/ink.js', 'assets/paintings/robe-plate.jpg', 'src/scenes/standin/robe-wash.png', 'src/scenes/standin/robe-ink.json', 'src/scenes/standin/robe-drain.png', 'src/scenes/standin/robe-bloom.png', 'src/scenes/standin/robe-pour.png', 'src/scenes/standin/robe-drops.png', 'src/scenes/standin/robe-flake-1.png', 'src/scenes/standin/robe-halo.png', 'src/scenes/robe/cut/robe-runs.png', 'src/scenes/robe/cut/robe-key.png', 'src/scenes/robe/cut/robe-key-in.png', 'src/scenes/robe/cut/robe-key.json', 'assets/hero/robe.glb'],
    song: ['assets/music/the-tide/beat.m4a', 'assets/music/the-tide/ground.m4a', 'assets/music/the-tide/voice.m4a'],
  },
  stairup: {
    open: ['assets/places/stair.json', 'assets/places/stair.glb', 'assets/paintings/stair.jpg', 'assets/living/stair-map.jpg', 'assets/living/stair-flow.jpg', 'assets/hero/robe.glb', 'assets/hero/heart.glb', 'assets/hero/pearl.glb'],
    along: [],
    later: ['src/scenes/robe.js', 'src/scenes/kit.js', 'src/scenes/lines.js', 'src/scenes/robe/ink.js', 'src/scenes/plate.js', 'src/scenes/sound.js', 'src/scenes/robe/cut/robe-runs.png'],
    song: ['assets/music/the-ladder/beat.m4a', 'assets/music/the-ladder/ground.m4a', 'assets/music/the-ladder/voice.m4a'],
  },
  received: {
    open: ['assets/places/received.json', 'assets/places/received.glb', 'assets/paintings/received.jpg', 'assets/living/received-flow.jpg', 'assets/living/received-map.jpg', 'assets/hero/robe.glb', 'assets/hero/heart.glb', 'assets/hero/pearl.glb', 'src/scenes/promise.js', 'src/scenes/promise/light.js', 'src/scenes/sound.js', 'src/scenes/kit.js', 'src/scenes/promise/robe.js', 'src/scenes/promise/target.js', 'src/scenes/promise/thread.js', 'src/scenes/plate.js', 'src/scenes/robe.js', 'src/scenes/lines.js', 'src/scenes/robe/ink.js', 'src/scenes/promise/paint/glow.png', ['wide','src/scenes/robe/cut/robe-runs.png']],
    along: ['src/scenes/standin/promise-light.png', 'src/scenes/promise/paint/brother.png'],
    later: [['tall','src/scenes/robe/cut/robe-runs.png']],
    song: ['assets/music/the-ladder/beat.m4a', 'assets/music/the-ladder/ground.m4a', 'assets/music/the-ladder/voice.m4a'],
  },
};
