/* =========================================================================
 * Merge Cats Defender — Rendering: asset queue + animation registration
 *
 * Every animation's frames are packed into a single spritesheet under
 * src/ASSETS/sheets/, described by `sheets.json` (key -> {fw, fh, n}). This
 * keeps the game to ~100 HTTP requests instead of ~700 individual frames,
 * so even a single-threaded static server loads it reliably.
 *
 * Frame textures are addressed as (sheetKey, frameIndex); frame 0 is the
 * canonical "portrait" used for icons and freshly-spawned sprites.
 * ========================================================================= */
window.PD = window.PD || {};

PD.Assets = (function () {
  var A = PD.GAME.ASSETS;

  // UI atlas: clean key -> file name (some source names contain spaces).
  var UI = {
    landing: 'LandingScreen.png', logo: 'Logo.png', ribbon: 'TitleRibbon.png',
    mapbg: 'LevelMap_Bg_Screen.png', nodeGreen: 'GreenLevel.png',
    nodeOrange: 'OrangeLvl.png', nodeLocked: 'LockedLevel.png',
    coinbar: 'CoinBar.png', coin: 'CoinIcon.png', gembar: 'GemsBarBg.png', gem: 'GemsIcon.png',
    wavebar: 'WaveBar.png',
    bar0: '0Bar.png', bar1: '1Bar.png', bar2: '2Bar.png', bar3: '3Bar.png', bar4: '4Bar.png', bar5: '5Bar.png',
    addbtn: 'AddBtn.png', addbtnDown: 'AddBtn_Pressed.png',
    paused: 'BgPaused.png',
    winpop: 'WinPopUp.png', winbonus: 'WinBonus.png', losepop: 'LosePopUp.png',
    btnGreen: 'BtnGreen.png', btnGreenDown: 'BtnGreenPressed.png',
    btnOrange: 'BtnOrange.png', btnOrangeDown: 'BtnOrangePressed.png',
    music: 'BtnMusic.png', musicOff: 'BtnMusicOff.png',
    sound: 'BtnSound.png', soundOff: 'BtnSound Off.png',
    vibra: 'BtnVibra.png', vibraOff: 'BtnVibra Off.png',
    setting: 'SettingBtn.png', help: 'BtnHelp.png',
    iconCat: 'Icon_Cat.png', iconHome: 'Icon_home.png', iconShop: 'Icon_Shop.png', iconAddon: 'Icon_Addon.png',
    selected: 'SelectedBorder.png', lockedCat: 'LockedCatBox.png', wallIcon: 'WallIcon.png',
    crimsun: 'CrimSunLogo.png'   // studio launch branding (distinct from ui_logo)
  };

  return {
    UI_KEYS: UI,

    // Queue every image the game needs. Call inside a scene's preload().
    queueAll: function (scene) {
      var sheets = scene.cache.json.get('sheets') || {};

      // Animation spritesheets (one request per animation)
      for (var key in sheets) {
        var s = sheets[key];
        scene.load.spritesheet(key, A + 'sheets/' + key + '.png', { frameWidth: s.fw, frameHeight: s.fh });
      }

      // Areas
      for (var a = 1; a <= 5; a++) scene.load.image('area' + a, A + 'areas/area' + a + '.png');

      // Bullets
      scene.load.image('bullet0', A + 'bullets/bullet0.png');
      scene.load.image('bullet1', A + 'bullets/bullet1.png');
      scene.load.image('bullet2', A + 'bullets/bullet2.png');

      // UI (encode spaces so a static server resolves the file). Skip any that
      // Boot already loaded (e.g. the CrimSun launch logo).
      for (var uk in UI) {
        if (scene.textures.exists('ui_' + uk)) continue;
        scene.load.image('ui_' + uk, A + 'ui/' + UI[uk].replace(/ /g, '%20'));
      }

      // Soundtracks (one looping track per semantic key; see PD.MUSIC).
      var files = (PD.MUSIC && PD.MUSIC.files) || {};
      for (var mk in files) scene.load.audio(mk, A + files[mk]);
    },

    // Build all named animations from the loaded spritesheets.
    registerAnims: function (scene) {
      var sheets = scene.cache.json.get('sheets') || {};
      var am = scene.anims;

      for (var key in sheets) {
        if (am.exists(key)) continue;
        var n = sheets[key].n;
        var fps = 12, repeat = -1;
        if (/_shoot$/.test(key))        { fps = 18; repeat = 0; }
        else if (/_idle$/.test(key))    { fps = 10; repeat = -1; }
        else if (/_walk$/.test(key))    { fps = 14; repeat = -1; }
        else if (/_attack$/.test(key) || /_fight$/.test(key)) { fps = 14; repeat = 0; }
        else if (key === 'shoot_fx')     { fps = 30; repeat = 0; }
        else if (key === 'explosion_fx') { fps = 34; repeat = 0; }

        am.create({
          key: key,
          frames: am.generateFrameNumbers(key, { start: 0, end: n - 1 }),
          frameRate: fps,
          repeat: repeat
        });
      }
    }
  };
})();
