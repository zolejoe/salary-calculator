const db = wx.cloud.database();

// ==================== 毒舌文案库（7 档 × 2 角色） ====================
// 公式：salary = (score² / 10) × factor（student=0.8, worker=1.2）

// 分档工具函数
function getMockTier(score) {
  if (score >= 680) return 'legendary';   // 学神级  学生37k-45k  社畜55k-68k
  if (score >= 620) return 'excellent';   // 学霸级  学生31k-37k  社畜46k-55k
  if (score >= 560) return 'great';       // 优秀级  学生25k-31k  社畜38k-46k
  if (score >= 500) return 'good';        // 良好级  学生20k-25k  社畜30k-38k
  if (score >= 420) return 'average';     // 普通级  学生14k-20k  社畜21k-30k
  if (score >= 300) return 'poor';        // 困难级  学生7k-14k   社畜11k-21k
  return 'tragic';                        // 惨剧级  学生0-7k     社畜0-11k
}

// 格式化月薪（用于嵌入文案）
function fmt(salary) {
  if (salary >= 10000) return (salary / 10000).toFixed(1).replace('.0', '') + '万';
  return salary.toLocaleString();
}

const mockTexts = {
  // ======= 学生视角：面向未来就业 =======
  student: {
    legendary: [
      '🧠 学神您好，毕业即巅峰，HR 已经跪着等您投简历了。',
      '🏆 这分数够清北挑专业了，毕业后月薪五位数起步，羡慕两个字我说累了。',
      '👑 大佬，考虑过毕业后的感受吗？普通人月薪的终点，是你的起点。',
      '🎯 坦白说，你这分数就算大学躺四年，出来也比大多数人强。',
    ],
    excellent: [
      '📚 学霸认证！努努力，毕业拿个 SP offer 不是梦。',
      '✨ 好学校 + 好专业 = 毕业月薪轻松 2 万+，你的起跑线已经领先 80% 的人了。',
      '🎓 985/211 稳了，记得选个好专业，别像我一样学土木…',
      '💡 这分数，大学别摸鱼，毕业大概率比你现在算出来的数字高。',
    ],
    great: [
      '👍 还不错！一本稳了，选对城市和专业，毕业后温饱不愁。',
      '📖 中上水平，努努力考研还能再翻个身。现在这分，大概毕业月薪一万出头。',
      '🏫 好点的一本、差点儿的 211，毕业后够你在省会城市租个一居室了。',
      '🔑 知识改变命运的第一步你已经迈出去了，第二步是别学冷门专业。',
    ],
    good: [
      '🙂 中规中矩，二本到一本之间。毕业月薪大概率在 8k-12k 徘徊。',
      '📋 这分刚好够本科线往上，好好选专业吧，专业比学校重要一百倍。',
      '🏠 努努力，毕业后找个二线城市，月薪够你交房租还能剩点外卖钱。',
      '🆗 普普通通，不丢人。大多数人其实都这水平，别被网上的人均年薪百万骗了。',
    ],
    average: [
      '😬 本科有点悬，专科倒是稳。毕业第一份工作月薪大概五六千。',
      '📉 宝，现实很残酷：你这个分对应的学历，HR 筛选简历的时候可能直接划走。',
      '😰 努把力吧少年，现在多考 50 分，将来月薪至少多 2000。',
      '🛒 毕业后可能要从销售、客服、文员做起，但别灰心，很多人后来混得也不错。',
    ],
    poor: [
      '💀 宝…要不考虑复读？你现在这分，毕业月薪可能还没你在学校的生活费高。',
      '😭 毕业后大概率是 3k-5k 的命，还不包吃住。趁现在，多刷几道题吧。',
      '🏭 不是打击你，这分熬到毕业出来，送外卖都比坐办公室挣得多。',
      '🥲 少年，社会马上要给你上第一课了——学费很贵，工资很低。',
    ],
    tragic: [
      '🤡 认真？这分就算毕业了，工资可能还没你手机月租贵。',
      '😱 听我一句劝，要么拼命学、要么趁早学门手艺，不然毕业季即失业季。',
      '💔 毕业后你的月薪大概够买一张回家的火车票——硬座。',
      '🆘 算了，别算了。赶紧放下手机去学习，现在还来得及。',
    ],
  },
  // ======= 社畜视角：直面当下处境 =======
  worker: {
    legendary: [
      '💰 月薪 ' + '5万+' + '！卷王，公司没你不行，但你这么卷同事压力很大。',
      '🏆 大佬，你都这薪资了还来测？是来凡尔赛的吧？',
      '👔 总监/VP 预备役，建议下次测的时候把股票期权也算进去。',
      '🔥 你这收入，在一线城市也算中上了。唯一的烦恼大概是税太高。',
    ],
    excellent: [
      '💼 月薪三四万，在一线城市过得还行，但房子嘛…还是得靠父母。',
      '📊 中产入门券已到手。建议：少看脉脉，那里人均年薪百万。',
      '🍜 周末能下馆子、假期能短途游、双十一敢清空购物车——不错了。',
      '😤 看着挺高是吧？扣完五险一金和税，到手也就那样。',
    ],
    great: [
      '🏠 月薪两三万，在一线城市合租个主卧没问题，整租有点肉疼。',
      '🛒 超市自由是有了，但山姆会员店还是得掂量一下。',
      '😅 比上不足比下有余，典型的「活得下去但买不起房」选手。',
      '📱 每次看到新款 iPhone 都要纠结一个月——这个月薪的真实写照。',
    ],
    good: [
      '🍱 月薪一万多，每天中午纠结点外卖还是带饭的水平。',
      '🏡 在一线城市，一个月工资刚好够交房租+吃饭，不负债就是胜利。',
      '😩 这不是你当年的理想薪资吧？但这就是大部分人真实的工资。',
      '💸 发了工资第一件事——还花呗，第二件事——继续用花呗。',
    ],
    average: [
      '📦 月薪几千到一万出头，双十一只能看着别人剁手。',
      '🥡 每天的幸福来源于外卖凑满减，不幸福来源于房租又涨了。',
      '😭 老板：这个工资能招到人真是赚大了。你：……我能怎么办。',
      '🏧 每个月最期待发工资，最绝望也是发工资——因为瞬间就没了。',
    ],
    poor: [
      '💀 月薪不到一万…兄弟，考虑过转行吗？送外卖都比这挣得多。',
      '🏭 听哥一句劝，进厂吧，至少包吃住。再不行送快递也行。',
      '😰 你这工资在大城市，每个月房租一交、饭一吃，基本清零。',
      '🤕 当年多考几分，现在也不至于被 HR 压价压成这样。',
    ],
    tragic: [
      '💔 这不是工资，这是公司给你的「生存补助金」。',
      '🤡 狗听了你的工资都沉默了三秒，然后汪汪大哭。',
      '😱 建议立刻更新简历，这工资还不如在家躺平领低保。',
      '🆘 你老板知道你测出这个数字，大概会心虚地给你画个饼。',
    ],
  },
};

// 学生专属 Slogan（7 档）
const studentSlogans = {
  legendary: [
    '✨ 清北在向你招手，毕业即巅峰，记得回来给我打赏。',
    '✨ 好好学，祖国的未来靠你了（认真脸）。',
  ],
  excellent: [
    '✨ 985 稳了，大学四年别荒废，你前途无量。',
    '✨ 好分数 + 选对专业 = 毕业就赢在起跑线。',
  ],
  great: [
    '✨ 一本妥了，选个喜欢的城市和学校，去过精彩的四年吧。',
    '✨ 发挥不错！大学多实习多社交，比绩点更重要。',
  ],
  good: [
    '✨ 中规中矩也不错，稳扎稳打，毕业后一样能混出头。',
    '✨ 这分数选个好专业比好学校重要，信我。',
  ],
  average: [
    '✨ 少年，还有时间！多考 50 分，人生轨迹就不一样。',
    '✨ 想清楚自己想做什么，比考多少分更关键。',
  ],
  poor: [
    '✨ 别灰心，最后冲刺还能涨好几十分，逆袭的故事每天都在发生。',
    '✨ 低分不可怕，可怕的是放弃。去学门技术也是好出路。',
  ],
  tragic: [
    '✨ 孩砸，现在努力还来得及！别让「未来月薪」真的只有这么点。',
    '✨ 知耻而后勇，今晚开始刷题，明年来测个不一样的数字。',
  ],
};

Page({
  data: {
    showResult: false,
    role: '',
    score: 0,
    salary: 0,
    studentSlogan: '',
    currentMock: '',
    canRetest: true,
    hasWatchedAd: false,
    canWatchAd: true,
    shareUnlocked: false,
  },

  // 选择角色
  selectRole(e) {
    const role = e.currentTarget.dataset.role;
    this.setData({ role });
  },

  // 输入分数
  onScoreInput(e) {
    let val = parseInt(e.detail.value, 10) || 0;
    if (val > 750) val = 750;
    if (val < 0) val = 0;
    this.setData({ score: val });
  },

  // 计算月薪
  calcSalary() {
    const { score, role } = this.data;
    if (!score || score <= 0) {
      wx.showToast({ title: '请输入你的高考分数', icon: 'none' });
      return;
    }

    // 核心公式：salary = (score² / 10) × 系数
    const base = (score * score) / 10;
    let factor = 1;
    if (role === 'student') factor = 0.8; // 学生减20%
    if (role === 'worker') factor = 1.2;  // 社畜加20%
    const salary = Math.round(base * factor);

    // 选取毒舌文案（7 档 + 角色区分）
    const tier = getMockTier(score);
    const mockPool = mockTexts[role] ? mockTexts[role][tier] : mockTexts.student[tier];
    const currentMock = mockPool[Math.floor(Math.random() * mockPool.length)];

    // 学生期许文案（按档位匹配）
    let studentSlogan = '';
    if (role === 'student') {
      const sloganPool = studentSlogans[tier];
      studentSlogan = sloganPool[Math.floor(Math.random() * sloganPool.length)];
    }

    this.setData({
      salary,
      currentMock,
      studentSlogan,
      showResult: true,
      canRetest: this.checkCanRetest(),
    });

    // 保存到排行榜
    this.saveToRank(score, salary);
  },

  // 检查今日是否可重测
  checkCanRetest() {
    const today = new Date().toDateString();
    const lastTest = wx.getStorageSync('lastTestDate');
    if (lastTest === today) {
      // 今天已测过，消耗一次重试机会
      const retries = wx.getStorageSync('retriesLeft');
      if (retries === undefined || retries === null) {
        wx.setStorageSync('retriesLeft', 2);
        return true;
      }
      if (retries > 0) {
        return true;
      }
      return false;
    }
    // 新的一天重置
    wx.setStorageSync('lastTestDate', today);
    wx.setStorageSync('retriesLeft', 3);
    return true;
  },

  // 保存到云数据库
  async saveToRank(score, salary) {
    try {
      // 获取用户 openId
      const cloudRes = await wx.cloud.callFunction({ name: 'getOpenId' });
      const openid = cloudRes.result.openid;

      const rankCollection = db.collection('rank');
      const query = await rankCollection.where({ _openid: openid }).get();

      const data = {
        score,
        salary,
        updateTime: db.serverDate(),
      };

      if (query.data.length > 0) {
        await rankCollection.doc(query.data[0]._id).update({ data });
      } else {
        await rankCollection.add({ data });
      }
    } catch (err) {
      console.error('保存排行榜失败', err);
    }
  },

  // 生成吐槽图片
  generatePoster() {
    const that = this;
    const { score, salary, role, currentMock } = that.data;

    // 先检查/请求相册权限，再开始绘制
    this.requestAlbumPermission(() => {
      wx.showLoading({ title: '海报生成中…' });

      const query = wx.createSelectorQuery();
      query.select('#posterCanvas')
        .fields({ node: true, size: true })
        .exec((res) => {
          if (!res || !res[0] || !res[0].node) {
            wx.hideLoading();
            wx.showToast({ title: 'Canvas 初始化失败', icon: 'none' });
            return;
          }

          const canvas = res[0].node;
          const ctx = canvas.getContext('2d');
          const dpr = wx.getSystemInfoSync().pixelRatio;

          // 设置 Canvas 实际像素尺寸
          const width = res[0].width;   // CSS 宽度 600
          const height = res[0].height; // CSS 高度 800
          canvas.width = width * dpr;
          canvas.height = height * dpr;
          ctx.scale(dpr, dpr);

          // ========== 开始绘制 ==========

          // 1. 渐变背景
          const gradient = ctx.createLinearGradient(0, 0, 0, height);
          gradient.addColorStop(0, '#fff0f0');
          gradient.addColorStop(0.5, '#ffe6e6');
          gradient.addColorStop(1, '#ffcccc');
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, width, height);

          // 2. 顶部装饰圆
          ctx.fillStyle = 'rgba(255,107,107,0.15)';
          ctx.beginPath();
          ctx.arc(width / 2, 120, 150, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,107,107,0.08)';
          ctx.beginPath();
          ctx.arc(width / 2, 120, 200, 0, Math.PI * 2);
          ctx.fill();

          // 3. 标题
          ctx.fillStyle = '#c0392b';
          ctx.font = 'bold 36px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🎓 分数 · 月薪计算器', width / 2, 80);

          // 4. 角色标签
          const roleLabel = role === 'student' ? '🎓 高三牲' : '💼 社畜';
          const roleBgColor = role === 'student' ? '#ff9f43' : '#1e90ff';
          this.drawRoundRect(ctx, width / 2 - 80, 110, 160, 40, 20, roleBgColor);
          ctx.fillStyle = '#fff';
          ctx.font = '20px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(roleLabel, width / 2, 137);

          // 5. 分数
          ctx.fillStyle = '#2c3e50';
          ctx.font = '22px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('你的分数', width / 2, 195);
          ctx.fillStyle = '#e74c3c';
          ctx.font = 'bold 60px sans-serif';
          ctx.fillText(`${score} 分`, width / 2, 260);

          // 6. 月薪
          ctx.fillStyle = '#2c3e50';
          ctx.font = '22px sans-serif';
          ctx.fillText('月薪 ≈', width / 2, 310);
          ctx.fillStyle = '#e67e22';
          ctx.font = 'bold 64px sans-serif';
          ctx.fillText(`💰 ${salary.toLocaleString()} 元`, width / 2, 380);

          // 7. 吐槽卡片背景
          const mockCardY = 415;
          const mockCardH = 150;
          this.drawRoundRect(ctx, 40, mockCardY, width - 80, mockCardH, 20, '#f3e5f5');

          // 8. 吐槽文案（支持自动换行）
          ctx.fillStyle = '#8e44ad';
          ctx.font = '24px sans-serif';
          ctx.textAlign = 'center';
          const mockLines = this.wrapText(ctx, `🤡 ${currentMock}`, width - 120);
          mockLines.forEach((line, i) => {
            ctx.fillText(line, width / 2, mockCardY + 45 + i * 36);
          });

          // 9. 底部 slogan
          ctx.fillStyle = '#aaa';
          ctx.font = '20px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('纯属娱乐，认真你就输了 😏', width / 2, 610);

          // 10. 底部装饰线
          ctx.strokeStyle = 'rgba(255,107,107,0.3)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(100, 640);
          ctx.lineTo(width - 100, 640);
          ctx.stroke();

          // 11. 底部提示
          ctx.fillStyle = '#bbb';
          ctx.font = '16px sans-serif';
          ctx.fillText('长按图片可保存或转发', width / 2, 670);

          // ========== 导出图片 ==========
          // Canvas 2D 绘图是异步的，需要延迟一下确保渲染完成
          setTimeout(() => {
            wx.canvasToTempFilePath({
              canvas: canvas,
              fileType: 'png',
              quality: 1,
              success: (fileRes) => {
                wx.hideLoading();
                // 保存到相册
                wx.saveImageToPhotosAlbum({
                  filePath: fileRes.tempFilePath,
                  success: () => {
                    wx.showToast({ title: '已保存到相册 ✅', icon: 'success' });
                  },
                  fail: (err) => {
                    console.error('保存相册失败', err);
                    if (err.errMsg && err.errMsg.includes('auth deny')) {
                      wx.showModal({
                        title: '需要相册权限',
                        content: '请在设置中开启相册权限，才能保存图片',
                        showCancel: false,
                      });
                    } else {
                      wx.showToast({ title: '保存失败，请重试', icon: 'none' });
                    }
                  },
                });
              },
              fail: (err) => {
                wx.hideLoading();
                console.error('导出图片失败', err);
                wx.showToast({ title: '图片生成失败', icon: 'none' });
              },
            });
          }, 300);
        });
    });
  },

  // 请求相册写入权限
  requestAlbumPermission(callback) {
    wx.getSetting({
      success: (res) => {
        if (res.authSetting['scope.writePhotosAlbum'] === false) {
          // 用户曾拒绝过，引导去设置页
          wx.showModal({
            title: '需要相册权限',
            content: '保存海报需要访问你的相册，请在设置中开启',
            confirmText: '去设置',
            success: (modalRes) => {
              if (modalRes.confirm) {
                wx.openSetting({
                  success: (settingRes) => {
                    if (settingRes.authSetting['scope.writePhotosAlbum']) {
                      callback();
                    }
                  },
                });
              }
            },
          });
        } else if (res.authSetting['scope.writePhotosAlbum'] === undefined) {
          // 首次请求
          wx.authorize({
            scope: 'scope.writePhotosAlbum',
            success: () => callback(),
            fail: () => {
              wx.showToast({ title: '需要相册权限才能保存', icon: 'none' });
            },
          });
        } else {
          // 已授权
          callback();
        }
      },
    });
  },

  // Canvas 圆角矩形绘制
  drawRoundRect(ctx, x, y, w, h, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
    ctx.fill();
  },

  // 文本自动换行
  wrapText(ctx, text, maxWidth) {
    const lines = [];
    let currentLine = '';
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const testLine = currentLine + char;
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && currentLine.length > 0) {
        lines.push(currentLine);
        currentLine = char;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);
    return lines.length > 0 ? lines : [text];
  },

  // 查看排行榜
  viewRanking() {
    wx.navigateTo({ url: '/pages/rank/rank' });
  },

  // 今日重测
  retestToday() {
    if (!this.data.canRetest) {
      wx.showToast({ title: '今日重试次数已用完', icon: 'none' });
      return;
    }

    const retries = wx.getStorageSync('retriesLeft') || 3;
    wx.setStorageSync('retriesLeft', retries - 1);

    this.setData({
      showResult: false,
      score: 0,
      salary: 0,
      currentMock: '',
      studentSlogan: '',
      canRetest: retries - 1 > 0,
    });
  },

  // 看广告改命（±5分）
  watchVideoToChangeScore() {
    if (!this.data.canWatchAd || this.data.hasWatchedAd) {
      wx.showToast({ title: '已看过广告或不可用', icon: 'none' });
      return;
    }

    // 模拟激励视频广告
    wx.showToast({ title: '观看广告中…', icon: 'loading' });

    setTimeout(() => {
      // 随机 ±5 分
      const delta = Math.floor(Math.random() * 11) - 5;
      let newScore = this.data.score + delta;
      if (newScore > 750) newScore = 750;
      if (newScore < 0) newScore = 0;

      // 重新计算
      const base = (newScore * newScore) / 10;
      let factor = 1;
      if (this.data.role === 'student') factor = 0.8;
      if (this.data.role === 'worker') factor = 1.2;
      const newSalary = Math.round(base * factor);

      // 更新文案（复用统一的分档逻辑）
      const newTier = getMockTier(newScore);
      const newMockPool = mockTexts[that.data.role] ? mockTexts[that.data.role][newTier] : mockTexts.student[newTier];
      const newMock = newMockPool[Math.floor(Math.random() * newMockPool.length)];

      this.setData({
        score: newScore,
        salary: newSalary,
        currentMock: newMock,
        hasWatchedAd: true,
        canWatchAd: false,
      });

      this.saveToRank(newScore, newSalary);

      wx.hideLoading();
      wx.showToast({
        title: delta >= 0 ? `分数 +${delta}！` : `分数 ${delta}…`,
        icon: 'none',
      });
    }, 2000);
  },

  // 分享解锁毒舌彩蛋
  shareToUnlock() {
    wx.showToast({ title: '请点击右上角分享', icon: 'none' });
  },

  // 分享给好友
  onShareAppMessage() {
    const { score, salary, role } = this.data;
    const roleName = role === 'student' ? '高三牲' : '社畜';
    return {
      title: score
        ? `我当年高考${score}分，现在月薪${salary}元！${roleName}来挑战！`
        : '测测你的高考分现在值多少月薪 💰',
      path: '/pages/index/index',
    };
  },

  // 分享到朋友圈
  onShareTimeline() {
    const { score, salary, role } = this.data;
    const roleName = role === 'student' ? '高三牲' : '社畜';
    return {
      title: score
        ? `我当年高考${score}分，现在月薪${salary}元！${roleName}来挑战！`
        : '测测你的高考分现在值多少月薪 💰',
    };
  },
});