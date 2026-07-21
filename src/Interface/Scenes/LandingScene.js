/* =========================================================================
 * Merge Cats Defender — Scene: Landing (title screen)
 * ========================================================================= */
window.PD = window.PD || {};

PD.LandingScene = class extends Phaser.Scene {
  constructor() { super('Landing'); }

  create() {
    var W = PD.GAME.WIDTH, H = PD.GAME.HEIGHT;

    PD.Audio.playMusic(PD.MUSIC.menu);   // shared menu soundtrack

    var bg = this.add.image(W / 2, H / 2, 'ui_landing');
    PD.UIKit.cover(bg, W, H);

    var logo = this.add.image(W / 2, 150, 'ui_logo').setOrigin(0.5);
    if (logo.width > 560) logo.setScale(560 / logo.width);
    this.tweens.add({ targets: logo, y: 162, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    PD.UIKit.label(this, W / 2, 372, 'Defend the Cat Kingdom!', 24, '#fff2cf');

    PD.UIKit.pillButton(this, W / 2, 448, 300, 82, 'PLAY', function () {
      this.scene.start('LevelMap');
    }.bind(this), 0x6ab04c);

    PD.UIKit.pillButton(this, W / 2, 546, 240, 58, 'How to Play', function () {
      this._showHelp();
    }.bind(this), 0x3d7fb5);

    this._buildSettings();
  }

  _buildSettings() {
    var s = PD.Save.load().settings;
    var y = 60, x = PD.GAME.WIDTH - 60, gap = 66;
    this._toggle(x, y, 'music', s.music ? 'ui_music' : 'ui_musicOff', function (on) {
      return on ? 'ui_music' : 'ui_musicOff';
    });
    this._toggle(x - gap, y, 'sound', s.sound ? 'ui_sound' : 'ui_soundOff');
    this._toggle(x - gap * 2, y, 'vibrate', s.vibrate ? 'ui_vibra' : 'ui_vibraOff');
  }

  _toggle(x, y, key, tex) {
    var s = PD.Save.load().settings;
    var on = { music: 'ui_music', sound: 'ui_sound', vibrate: 'ui_vibra' };
    var off = { music: 'ui_musicOff', sound: 'ui_soundOff', vibrate: 'ui_vibraOff' };
    var img = this.add.image(x, y, s[key] ? on[key] : off[key]).setInteractive({ useHandCursor: true });
    if (img.width > 60) img.setScale(60 / img.width);
    var self = this;
    img.on('pointerup', function () {
      s[key] = !s[key];
      PD.Save.save();
      img.setTexture(s[key] ? on[key] : off[key]);
      if (img.width > 60) img.setScale(60 / img.width);
      PD.Audio.click();
      if (key === 'music') PD.Audio.setMusicEnabled(s.music);   // stop now / resume scene track
      if (key === 'vibrate' && s[key]) PD.Audio.vibrate(30);
    });
  }

  _showHelp() {
    var W = PD.GAME.WIDTH, H = PD.GAME.HEIGHT;
    var layer = this.add.container(0, 0).setDepth(100);
    var shade = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.72).setInteractive();
    var panel = this.add.graphics();
    panel.fillStyle(0x24384c, 1).fillRoundedRect(W / 2 - 380, H / 2 - 230, 760, 460, 20);
    panel.lineStyle(4, 0xffd479, 0.8).strokeRoundedRect(W / 2 - 380, H / 2 - 230, 760, 460, 20);
    var lines = [
      'HOW TO PLAY',
      '',
      '• Pick a cat from the dock, then tap a lane cell to deploy it.',
      '• Coins tick up over time and drop when enemies die — spend wisely.',
      '• Shooter cats fire down their lane. Guardian shields the frontline.',
      '• Cat Boxing punches anything that gets close.',
      '• Stop every wave before enemies reach the left edge.',
      '• Bosses appear at milestone waves — focus your fire!',
      '',
      'Tap anywhere to close.'
    ];
    var txt = this.add.text(W / 2, H / 2 - 10, lines.join('\n'), {
      fontFamily: PD.UIKit.FONT, fontSize: '22px', color: '#eaf3fb', align: 'center', lineSpacing: 8
    }).setOrigin(0.5);
    layer.add([shade, panel, txt]);
    shade.on('pointerup', function () { layer.destroy(); });
  }
};
