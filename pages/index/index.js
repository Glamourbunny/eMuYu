const app = getApp();

Page({
  data: {
    merit: 0,
    soundEnabled: true,
    vibrateEnabled: true,
    incrementType: 1,
    isShaking: false,
    floatTexts: [],
    fishImage: '/fish.png'
  },

  audioContext: null,
  floatId: 0,
  audioReady: false,

  onLoad() {
    this.setData({
      merit: app.globalData.merit,
      soundEnabled: app.globalData.soundEnabled,
      vibrateEnabled: app.globalData.vibrateEnabled,
      incrementType: app.globalData.incrementType
    });

    this.initAudio();
  },

  onShow() {
    if (this.audioContext && this.audioReady) {
      this.audioContext.play();
    }
  },

  onHide() {
    if (this.audioContext) {
      this.audioContext.stop();
    }
  },

  onImageError() {
    this.setData({
      fishImage: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIj48Y2lyY2xlIGN4PSIxMDAiIGN5PSIxMDAiIHI9IjgwIiBmaWxsPSIjOTQ5NDk0Ii8+PC9zdmc+'
    });
  },

  initAudio() {
    this.audioContext = wx.createInnerAudioContext();
    this.audioContext.src = '/wooden-fish.wav';
    this.audioContext.obeyMuteSwitch = false;
    this.audioContext.autoplay = false;

    this.audioContext.onCanplay(() => {
      this.audioReady = true;
    });

    this.audioContext.onError((res) => {
      console.log('音频加载失败', res);
      this.audioReady = false;
    });
  },

  tapFish(e) {
    const increment = this.data.incrementType;
    const newMerit = this.data.merit + increment;

    this.setData({
      merit: newMerit
    });

    app.globalData.merit = newMerit;
    app.saveMerit();

    this.playShake();
    this.addFloatText(increment);
    this.playSound();
    this.doVibrate();
  },

  playShake() {
    this.setData({ isShaking: true });
    setTimeout(() => {
      this.setData({ isShaking: false });
    }, 150);
  },

  addFloatText(value) {
    const id = ++this.floatId;
    const x = 130 + Math.random() * 140;
    const y = 200 + Math.random() * 100;

    const floatText = {
      id,
      value,
      x,
      y
    };

    this.setData({
      floatTexts: [...this.data.floatTexts, floatText]
    });

    setTimeout(() => {
      this.setData({
        floatTexts: this.data.floatTexts.filter(t => t.id !== id)
      });
    }, 1000);
  },

  playSound() {
    if (!this.data.soundEnabled) return;

    if (this.audioContext) {
      this.audioContext.stop();
      this.audioContext.play();
    }
  },

  doVibrate() {
    if (!this.data.vibrateEnabled) return;

    wx.vibrateShort({
      type: 'medium',
      success: () => {},
      fail: () => {}
    });
  },

  toggleSound() {
    const newValue = !this.data.soundEnabled;
    this.setData({ soundEnabled: newValue });
    app.globalData.soundEnabled = newValue;
  },

  toggleVibrate() {
    const newValue = !this.data.vibrateEnabled;
    this.setData({ vibrateEnabled: newValue });
    app.globalData.vibrateEnabled = newValue;
  },

  changeIncrement() {
    const options = [1, 3, 9];
    const currentIndex = options.indexOf(this.data.incrementType);
    const nextIndex = (currentIndex + 1) % options.length;
    const newValue = options[nextIndex];

    this.setData({ incrementType: newValue });
    app.globalData.incrementType = newValue;
  },

  confirmReset() {
    wx.showModal({
      title: '确认清零',
      content: '确定要清空所有功德值吗？此操作不可恢复。',
      success: (res) => {
        if (res.confirm) {
          this.setData({ merit: 0, floatTexts: [] });
          app.globalData.merit = 0;
          app.saveMerit();
        }
      }
    });
  },

  onUnload() {
    if (this.audioContext) {
      this.audioContext.destroy();
    }
  }
})