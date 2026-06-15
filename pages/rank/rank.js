const db = wx.cloud.database();
Page({
  data: {
    type: 'salary',
    rankList: []
  },
  onLoad() {
    this.loadRank();
  },
  switchType(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({ type }, () => this.loadRank());
  },
  async loadRank() {
    wx.showLoading({ title: '加载中' });
    const orderBy = this.data.type === 'salary' ? 'salary' : 'score';
    try {
      const res = await db.collection('rank').orderBy(orderBy, 'desc').limit(50).get();
      const list = res.data.map(item => {
        const date = new Date(item.updateTime);
        return {
          ...item,
          updateTimeStr: `${date.getMonth()+1}/${date.getDate()}`
        };
      });
      this.setData({ rankList: list });
    } catch (err) {
      console.error(err);
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
    wx.hideLoading();
  }
});