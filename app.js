App({
  globalData: {
    merit: 0,
    soundEnabled: true,
    vibrateEnabled: true,
    incrementType: 1
  },
  onLaunch() {
    const merit = wx.getStorageSync('merit');
    if (merit) {
      this.globalData.merit = merit;
    }
  },
  saveMerit() {
    wx.setStorageSync('merit', this.globalData.merit);
  }
})