/* =========================================================================
 * Merge Cats Defender — entry point. Builds the Phaser.Game and registers scenes.
 * ========================================================================= */
(function () {
  var config = {
    type: Phaser.AUTO,
    width: PD.GAME.WIDTH,
    height: PD.GAME.HEIGHT,
    backgroundColor: '#0e1a26',
    parent: 'game',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    render: { antialias: true, roundPixels: false },
    scene: [
      PD.BootScene,
      PD.PreloadScene,
      PD.LandingScene,
      PD.LevelMapScene,
      PD.SquadSelectScene,
      PD.BattleScene
    ]
  };

  window.PawDefenseGame = new Phaser.Game(config);
})();
