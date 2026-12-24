// Bump this together with version.json and the VERSION in sw.js (tests/check.mjs makes sure they match).
export const VERSION='0.1.2';
export const CHANGES=[
['0.1.2',['Updating is safer: the new version downloads fully before it takes over, so losing signal can’t break your game.','Get Latest Version always fetches the newest files, and tells you if something went wrong.','Reset save data now works from the pause menu too.']],
['0.1.1',['Two bigger piles to dig through: 300 bricks and a ridiculous 1,000.','Bright and sleepy bricks are now explained up front, and the sleepy ones look asleep.','How to Play is on the home screen.','The before/after slider now goes the way its labels say.','Rocket and teddy land on the moon together, fully in view.','The room starts properly messy: the bunting goes up once you have earned it.']],
['0.1.0','The first prototype. One playroom, sixty bricks, one teddy and one rocket.']];
