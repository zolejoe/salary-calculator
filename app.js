App({
  onLaunch() {
    // 初始化云开发（如果需要排行榜）
    if (wx.cloud) {
      wx.cloud.init({
        env: '你的云环境ID', // 请替换成你自己的云环境ID
        traceUser: true
      })
    }
    console.log('分数月薪计算器启动')
  },

  globalData: {
    userRole: '' // 全局角色缓存，可选
  }
})