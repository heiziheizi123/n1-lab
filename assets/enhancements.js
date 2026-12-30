/* Progressive enhancements: study time, calendar, daily encouragement and themes. */
'use strict';
  const THEME_KEY = 'n1lab-theme-v01';
  const HOUR = 3600;
  const WALLPAPER_LIMIT = 500_000;
  const wallpaperRequests = new Map();
  const validWallpaper = value => typeof value === 'string' &&
    value.length <= WALLPAPER_LIMIT && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
  const Y2K_COLORS = new Map([
    ['pink', '草莓粉'],
    ['lavender', '葡萄紫'],
    ['mint', '薄荷绿'],
    ['blue', '电玩蓝'],
    ['cream', '奶油黄']
  ]);
  const GLASS_BACKGROUNDS = new Map([
    ['peach', '猫咪黑白'],
    ['ocean', '猫咪近景'],
    ['mint', '石墨黑'],
    ['lilac', '烟灰色']
  ]);
  const THEMES = [
    { id: 'light', name: '基础浅色', desc: '轻盈浅色背景与深色文字，久看也舒服。', hours: 0 },
    { id: 'glass', name: '玻璃', desc: '黑白背景与透明玻璃面板。', hours: 10 },
    { id: 'y2k', name: 'Y2K', desc: '纯色面板与复古像素窗框。', hours: 11 },
    { id: 'custom', name: '自定义装饰', desc: '描述颜色与氛围，上传图片拼贴背景。', hours: 15 }
  ];
  const QUOTES = [
    '今天不必一下子走很远，认真完成眼前这一题就很好。',
    '你昨天觉得陌生的句子，今天已经熟悉了一点。',
    '慢慢来不是落后，是在把每一步走稳。',
    '错题不是判决书，它只是下一次进步的线索。',
    '允许自己休息，也记得回来。积累一直在等你。',
    '不需要每天都状态满分，十分钟的专注也有分量。',
    '把注意力放回这道题，未来的你正在被此刻的你帮助。',
    '你积累的每一个词，都会在某个时刻给你回应。',
    '今天的坚持，不用向谁证明，它属于你。',
    '难题只是暂时没熟悉，不是你没有能力。',
    '进步常常很安静，但它确实正在发生。',
    '为自己的每一次认真，留一点掌声。',
    '先完成，再完善。你已经比停留在想象中更接近目标。',
    '学得慢一点也没关系，记住比速度重要。',
    '今天的空白，就留给下一道题吧。',
    '你不需要完美地开始，只需要真实地开始。',
    '疲惫时降低一点强度，但别轻易否定自己的努力。',
    '每一次复习，都是在给记忆多铺一块砖。',
    '把“我不会”改成“我还没学会”，心态会不一样。',
    '愿你今天既有专注的时刻，也有安心休息的时刻。',
    '那些看似重复的日子，正在悄悄塑造你的语感。',
    '不急着追赶别人，你有自己的节奏和方向。',
    '遇到不会的题，正说明你找到了新的成长空间。',
    '今天也辛苦了。给自己一个肯定，再向前一点点。',
    '稳定的积累，比偶尔的冲刺更有力量。',
    '你认真写下的答案，都是走向熟练的脚印。',
    '保持好奇，允许犯错，享受语言慢慢变清晰的过程。',
    '哪怕今天只记住一个表达，也是值得的一天。',
    '别忘了喝水、眨眼、伸个懒腰，然后再继续。',
    '你离目标更近的证据，就藏在每一次不肯放弃里。',
    '今天不必闪闪发光，安静地进步也很好。'
  ];
  const COLOR_WORDS = {
    '粉': ['#ffe3ef', '#f8cfe3'], '粉色': ['#ffe3ef', '#f8cfe3'], 'pink': ['#ffe3ef', '#f8cfe3'],
    '蓝': ['#ffe6d5', '#ffd9c2'], '蓝色': ['#ffe6d5', '#ffd9c2'], 'blue': ['#ffe6d5', '#ffd9c2'],
    '绿': ['#def5e9', '#d4f0e4'], '绿色': ['#def5e9', '#d4f0e4'], 'mint': ['#def5e9', '#d4f0e4'],
    '紫': ['#ffe8ee', '#fbdcc5'], '紫色': ['#ffe8ee', '#fbdcc5'], 'purple': ['#ffe8ee', '#fbdcc5'],
    '黄': ['#fff3cc', '#ffedb8'], '奶黄': ['#fff3cc', '#ffedb8'], '橙': ['#ffead7', '#ffe0c2'],
    '白': ['#f7f9fc', '#eef2f7'], '灰': ['#edf0f3', '#e1e6eb'],
    '海': ['#d8f3f5', '#d8efe2'], '天': ['#ffe6d5', '#ffd9c2'], '森林': ['#e0f0df', '#cfe8d7'],
    '可爱': ['#ffe7f1', '#ffe0cf'], '温柔': ['#fff0e5', '#fbe3d3'], '治愈': ['#e2f5e9', '#eef5df'],
    '简约': ['#f4f6f8', '#e9eef3'], '学习': ['#eef4dc', '#e8f5ef'], '清爽': ['#e1f5f3', '#eef4dc'],
    '梦幻': ['#ffe8ee', '#fce6d4'], '复古': ['#f5e9d5', '#e5ecd9'], 'dark': ['#e8ebef', '#dfe4e9']
  };
  const STICKERS = ['🌷', '⭐', '🫧', '🎀', '🌙', '🍀', '☁️', '🩷', '📚', '🌸', '🧸', '🪽'];
  const defaultCustom = () => ({ a: '#fff1c9', b: '#dcf5eb', accent: '#c95a30', stickers: ['⭐', '🫧'], collage: [] });
  const enhEsc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeInt = value => Number.isFinite(Number(value)) && Number(value) >= 0 ? Math.floor(Number(value)) : 0;
  const isBluePurple = value => {
    const h = String(value || '');
    if (!/^#[0-9a-f]{6}$/i.test(h)) return false;
    const r = parseInt(h.slice(1, 3), 16) / 255, g = parseInt(h.slice(3, 5), 16) / 255, b = parseInt(h.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    if (!d) return false;
    let hue = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    hue = (hue * 60 + 360) % 360;
    return hue >= 190 && hue <= 305;
  };
  const isValidHex = value => /^#[0-9a-f]{6}$/i.test(String(value || '')) && !isBluePurple(value);
  function migrateState() {
    state.history = Array.isArray(state.history) ? state.history.filter(x => x && typeof x === 'object') : [];
    state.wrong = Array.isArray(state.wrong) ? state.wrong : [];
    state.saved = Array.isArray(state.saved) ? state.saved : [];
    state.sessions = Array.isArray(state.sessions) ? state.sessions : [];
    state.examHistory = Array.isArray(state.examHistory) ? state.examHistory : [];
    state.settings = state.settings && typeof state.settings === 'object' ? state.settings : {};
    if (!Y2K_COLORS.has(state.settings.y2kColor)) state.settings.y2kColor = 'pink';
    if (state.settings.glassBackground === 'cat') state.settings.glassBackground = 'peach';
    if (!GLASS_BACKGROUNDS.has(state.settings.glassBackground)) state.settings.glassBackground = 'peach';
    const wallpapers = state.settings.wallpapers;
    state.settings.wallpapers = Object.fromEntries(['glass', 'y2k']
      .filter(theme => validWallpaper(wallpapers?.[theme]))
      .map(theme => [theme, wallpapers[theme]]));
    state.settings.avatar = normalizeAvatar(state.settings.avatar);
    state.studySeconds = safeInt(state.studySeconds);
    state.dailyStudy = state.dailyStudy && typeof state.dailyStudy === 'object' ? state.dailyStudy : {};
    for (const key of Object.keys(state.dailyStudy)) state.dailyStudy[key] = safeInt(state.dailyStudy[key]);
    const custom = { ...defaultCustom(), ...(state.settings.customTheme || {}) };
    custom.a = isValidHex(custom.a) ? custom.a : defaultCustom().a;
    custom.b = isValidHex(custom.b) ? custom.b : defaultCustom().b;
    custom.accent = isValidHex(custom.accent) ? custom.accent : defaultCustom().accent;
    custom.stickers = Array.isArray(custom.stickers) ? custom.stickers.filter(x => typeof x === 'string').slice(0, 6) : defaultCustom().stickers;
    custom.collage = Array.isArray(custom.collage) ? custom.collage.filter(x => typeof x === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(x)).slice(0, 6) : [];
    state.settings.customTheme = custom;
    const preferred = state.settings.theme || localStorage.getItem(THEME_KEY) || 'light';
    state.settings.theme = THEMES.some(t => t.id === preferred) ? preferred : 'light';
  }
  function customTheme() { return state.settings.customTheme; }
  function totalSeconds() { return safeInt(state.studySeconds); }
  function totalHours() { return totalSeconds() / HOUR; }
  function unlocked(id) { const item = THEMES.find(t => t.id === id); return !!item && totalHours() >= item.hours; }
  function activeTheme() { return unlocked(state.settings.theme) ? state.settings.theme : 'light'; }
  function formatDuration(seconds, compact) {
    const s = safeInt(seconds), h = Math.floor(s / HOUR), m = Math.floor((s % HOUR) / 60);
    if (compact) return h ? `${h}小时${m}分` : m ? `${m}分钟` : `${s}秒`;
    return h ? `${h} 小时 ${m} 分钟` : `${m} 分钟 ${s % 60} 秒`;
  }
  function dailySeconds(day) { return safeInt(state.dailyStudy[day]); }
  function dailyQuote() {
    const now = new Date();
    const start = Date.UTC(now.getFullYear(), 0, 0);
    const index = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - start) / 86400000) - 1;
    return QUOTES[(index + QUOTES.length) % QUOTES.length];
  }
  function quoteCard() {
    return `<div class="quote-card"><div class="quote-mark">“</div><div><div class="quote-text">${dailyQuote()}</div><div class="quote-sub">每日鼓励 · ${new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' })}</div></div></div>`;
  }
  function tickStudy() {
    if (!session || document.hidden) { lastStudyTick = Date.now(); return 0; }
    const now = Date.now(), elapsed = Math.min(30, Math.max(0, Math.floor((now - lastStudyTick) / 1000)));
    lastStudyTick = now;
    if (!elapsed) return 0;
    const day = date();
    state.studySeconds = safeInt(state.studySeconds) + elapsed;
    state.dailyStudy[day] = dailySeconds(day) + elapsed;
    return elapsed;
  }
  function flushStudy() {
    const elapsed = tickStudy();
    if (elapsed || session) save();
    return elapsed;
  }
  function applyTheme() {
    const theme = activeTheme(), custom = customTheme();
    document.body.dataset.theme = theme;
    document.body.dataset.glassBackground = state.settings.glassBackground;
    document.body.dataset.y2kColor = state.settings.y2kColor;
    document.body.style.removeProperty('--blue');
    document.body.style.removeProperty('--hero-a');
    document.body.style.removeProperty('--hero-b');
    document.body.style.removeProperty('--surface-soft');
    document.body.style.removeProperty('--page-background');
    document.body.style.removeProperty('--uploaded-wallpaper');
    const wallpaper = state.settings.wallpapers[theme];
    document.body.dataset.hasWallpaper = String(Boolean(wallpaper));
    if (wallpaper) document.body.style.setProperty('--uploaded-wallpaper', `url("${wallpaper}")`);
    if (theme === 'custom') {
      document.body.style.setProperty('--blue', custom.accent);
      document.body.style.setProperty('--hero-a', custom.a);
      document.body.style.setProperty('--hero-b', custom.b);
      document.body.style.setProperty('--surface-soft', custom.b);
      document.body.style.setProperty('--page-background', custom.a);
    }
    document.documentElement.style.setProperty('--theme-color', theme === 'glass' ? '#141416' : theme === 'y2k' ? '#f8dce8' : '#faf6f1');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'glass' ? '#141416' : theme === 'y2k' ? '#f8dce8' : '#faf6f1');
    document.getElementById('collage-layer')?.remove();
    if (theme === 'custom' && custom.collage.length) {
      const layer = document.createElement('div');
      layer.id = 'collage-layer';
      layer.style.cssText = 'position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none';
      custom.collage.forEach((src, i) => {
        const img = document.createElement('img');
        img.src = src; img.alt = '';
        const positions = [[8, 12, -8], [78, 8, 7], [65, 72, -5], [14, 76, 6], [43, 4, 3], [88, 66, -7]];
        const [left, top, rotate] = positions[i % positions.length];
        img.style.cssText = `position:absolute;left:${left}%;top:${top}%;width:150px;height:150px;object-fit:cover;border:7px solid #ffffffd9;border-radius:14px;box-shadow:0 10px 30px #4a342620;transform:rotate(${rotate}deg);opacity:.8`;
        layer.appendChild(img);
      });
      document.body.appendChild(layer);
    }
  }
  function accuracy(list) {
    const total = list.length, ok = list.filter(x => x.ok === true).length;
    return { total, ok, rate: total ? Math.round(ok / total * 100) : null };
  }
  function examAccuracyGroups() {
    const groups = new Map();
    for (const item of state.history) {
      const match = String(item.day || '').match(/^(\d{4})-(0[7-9]|1[0-2])-\d{2}$/);
      if (!match) continue;
      const key = `${match[1]}-${match[2]}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    }
    return [...groups.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }
  function examAccuracyHtml() {
    const groups = examAccuracyGroups();
    if (!groups.length) return '<p class="sub">尚无 7–12 月的考试作答记录。完成练习或模拟考试后，会按实际作答的年、月自动归档。</p>';
    const rows = groups.map(([key, list]) => {
      const a = accuracy(list), [year, month] = key.split('-');
      return `<tr><td>${year} 年 ${Number(month)} 月考试</td><td>${a.ok} / ${a.total}</td><td>${a.rate}%</td></tr>`;
    }).join('');
    const yearMap = new Map();
    for (const [key, list] of groups) { const y = key.slice(0, 4); if (!yearMap.has(y)) yearMap.set(y, []); yearMap.get(y).push(...list); }
    const yearRows = [...yearMap.entries()].sort((a, b) => b[0].localeCompare(a[0])).map(([year, list]) => {
      const a = accuracy(list);
      return `<tr><td><strong>${year} 年 7–12 月合计</strong></td><td>${a.ok} / ${a.total}</td><td><strong>${a.rate}%</strong></td></tr>`;
    }).join('');
    return `<div style="overflow:auto"><table class="accuracy-table"><thead><tr><th>考试区间</th><th>答对 / 作答</th><th>正确率</th></tr></thead><tbody>${rows}${yearRows}</tbody></table></div><p class="help-text">按每次实际作答日期归档；同月重复练习会重复计入。未作答的模拟考题按错误计算，练习中未提交的题不计入。没有真题年份字段的旧记录不臆造归类。</p>`;
  }
  function studyStripHtml() {
    const nextTheme = THEMES.find(t => t.hours > totalHours());
    const progress = nextTheme ? Math.min(100, totalHours() / nextTheme.hours * 100) : 100;
    return `<div class="card section"><div class="study-strip"><div><div class="sub">累计有效学习</div><div class="stat">${formatDuration(totalSeconds(), true)}</div></div><div class="progress-track" aria-label="下一个主题解锁进度"><span style="width:${progress}%"></span></div><div class="sub">${nextTheme ? `再学 ${formatDuration(Math.ceil((nextTheme.hours * HOUR - totalSeconds()) / 60) * 60, true)} 解锁「${nextTheme.name}」` : '全部主题已解锁，尽情装饰吧'}</div></div><p class="help-text">仅在打开练习或考试页面且页面可见时累计，每 10 秒自动保存；切到后台不会继续计时。</p></div>`;
  }
  function themeBackgroundPicker() {
    const theme = activeTheme();
    if (theme !== 'glass' && theme !== 'y2k') return '';
    const hasWallpaper = Boolean(state.settings.wallpapers[theme]);
    const label = theme === 'glass' ? '玻璃背景' : 'Y2K 背景';
    const options = [...GLASS_BACKGROUNDS].map(([id, name]) =>
      `<option value="${id}" ${state.settings.glassBackground === id ? 'selected' : ''}>${name}</option>`).join('');
    const palette = [...Y2K_COLORS].map(([id, name]) =>
      `<option value="${id}" ${state.settings.y2kColor === id ? 'selected' : ''}>${name}</option>`).join('');
    return `<div class="theme-background-controls" role="group" aria-label="${label}">
      ${theme === 'glass' && !hasWallpaper ? `<label class="glass-picker">${label} <select onchange="setGlassBackground(this)">${options}</select></label>` : ''}
      ${theme === 'y2k' ? `<label class="y2k-color-picker">网页配色 <select onchange="setY2kColor(this.value)">${palette}</select></label>` : ''}
      <label class="wallpaper-upload">${hasWallpaper ? '更换背景' : '上传背景'}<input type="file" accept="image/png,image/jpeg,image/webp" onchange="uploadWallpaper(this)"></label>
      ${hasWallpaper ? '<button class="wallpaper-reset" type="button" onclick="resetWallpaper()">恢复默认背景</button>' : ''}
    </div>`;
  }

  function setY2kColor(color) {
    if (activeTheme() !== 'y2k' || !Y2K_COLORS.has(color)) return;
    const previous = state.settings.y2kColor;
    state.settings.y2kColor = color;
    try { save(); }
    catch {
      state.settings.y2kColor = previous;
      render();
      alert('无法保存配色，请稍后再试。');
      return;
    }
    document.body.dataset.y2kColor = color;
  }

  function setGlassBackground(select) {
    const id = select.value;
    if (activeTheme() !== 'glass' || !GLASS_BACKGROUNDS.has(id)) return;
    state.settings.glassBackground = id;
    document.body.dataset.glassBackground = id;
    save();
  }

  async function uploadWallpaper(input) {
    const theme = activeTheme();
    const file = input.files?.[0];
    input.value = '';
    if (!file || (theme !== 'glass' && theme !== 'y2k')) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 12 * 1024 * 1024) {
      alert('请选择 12 MB 以内的 JPG、PNG 或 WebP 图片。');
      return;
    }
    const settings = state.settings;
    const request = {};
    wallpaperRequests.set(theme, request);
    const source = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = source;
      await image.decode();
      if (state.settings !== settings || wallpaperRequests.get(theme) !== request) return;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      let scale = Math.min(1, 1440 / Math.max(image.naturalWidth, image.naturalHeight));
      let result;
      for (let attempt = 0; attempt < 5; attempt++) {
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        result = canvas.toDataURL('image/jpeg', .78);
        if (validWallpaper(result)) break;
        scale *= .72;
      }
      if (!validWallpaper(result)) throw new Error('图片压缩失败，请换一张图片。');
      saveWallpaper(theme, result);
    } catch (error) {
      if (wallpaperRequests.get(theme) === request && state.settings === settings) {
        alert(error.name === 'QuotaExceededError' ? '浏览器存储空间不足，原背景已保留。' : '无法保存这张背景，请试试另一张图片。');
      }
    } finally {
      URL.revokeObjectURL(source);
      if (wallpaperRequests.get(theme) === request) wallpaperRequests.delete(theme);
    }
  }

  function saveWallpaper(theme, image) {
    const previous = state.settings.wallpapers;
    const next = { ...previous };
    if (image) next[theme] = image;
    else delete next[theme];
    state.settings.wallpapers = next;
    try { save(); }
    catch (error) {
      state.settings.wallpapers = previous;
      throw error;
    }
    if (activeTheme() === theme) render();
  }

  function resetWallpaper() {
    const theme = activeTheme();
    if (theme !== 'glass' && theme !== 'y2k') return;
    wallpaperRequests.delete(theme);
    try { saveWallpaper(theme, null); }
    catch { alert('无法保存背景设置，请稍后再试。'); }
  }

  function quickStartHtml() {
    return `<div class="section"><h2>快捷开始</h2><div class="grid">${[['vocab', '語彙训练', '读音 · 词义 · 用法'], ['grammar', '文法训练', 'N1 语法 · 语境判断'], ['reading', '読解训练', '论点 · 推理 · 细节']].map(([t, n, d]) => `<button class="tile" onclick="startPractice('${t}')"><strong>${n} ↗</strong><span>${d}</span></button>`).join('')}</div></div>`;
  }

  const WEBCORE_ICONS = [
    ['01110','11011','10001','11111','10001','10001'],
    ['00100','11111','01110','10101','00100','01010'],
    ['11011','11111','10101','10101','11111','00100'],
    ['01110','10001','10101','10111','10001','01110'],
    ['01110','01010','11111','10001','10101','11111'],
    ['01010','11111','10001','11111','10101','11111']
  ];

  function webcoreIcon(index) {
    return WEBCORE_ICONS[index].flatMap((row, y) => [...row]
      .map((pixel, x) => pixel === '1' ? `${x * 3}px ${y * 3}px currentColor` : '')
      .filter(Boolean)).join(',');
  }

  function glitterTitle(asset, label) {
    return `<picture class="webcore-gif-title">
      <source media="(prefers-reduced-motion: reduce)" srcset="assets/glitter-titles/${asset}.png">
      <img src="assets/glitter-titles/${asset}.gif" alt="${label}">
    </picture>`;
  }

  function webcoreShortcutsHtml() {
    const shortcuts = [
      ['語彙练习', '读音 · 词义', "startPractice('vocab')"],
      ['文法练习', '句型 · 排序', "startPractice('grammar')"],
      ['読解练习', '文章 · 推论', "startPractice('reading')"],
      ['模拟考试', '限时笔试', "go('exam')"],
      ['错题本', '重做错题', "go('wrong')"],
      ['学习日历', '打卡记录', "go('calendar')"]
    ];
    return `<section class="card webcore-directory section" aria-labelledby="webcore-directory-title">
      <h2 id="webcore-directory-title">${glitterTitle('navigation', '学习导航')}</h2>
      <div class="webcore-shortcuts">
        ${shortcuts.map(([title, description, action], index) => `
          <button type="button" class="webcore-shortcut" onclick="${action}">
            <span class="webcore-shortcut-icon" aria-hidden="true"><i style="box-shadow:${webcoreIcon(index)}"></i></span>
            <span><strong>${title}</strong><small>${description}</small></span>
          </button>`).join('')}
      </div>
    </section>`;
  }

  function webcoreHomeHtml(accuracyRate) {
    return `<div class="hero webcore-welcome">
      <div class="home-intro">
        <h1>${glitterTitle('site', 'N1 LAB 学习小站')}</h1>
        <p>词汇、文法、阅读练习与模拟考试</p>
        <div class="webcore-welcome-actions"><button class="btn" onclick="startPractice('all')">开始混合练习</button></div>
        ${themeBackgroundPicker()}
      </div>
      <img class="webcore-study-gif" src="assets/wardrobe/kittens.gif" alt="" width="80" height="40">
    </div>
    <div class="webcore-home-grid section">
      ${webcoreShortcutsHtml()}
      ${avatarStudioHtml()}
      <div class="webcore-home-status">
        <section class="card webcore-scoreboard" aria-labelledby="webcore-score-title">
          <h2 id="webcore-score-title">${glitterTitle('records', '学习记录')}</h2>
          <dl>
            <div><dt>今日答题</dt><dd>${today().length} 题</dd></div>
            <div><dt>正确率</dt><dd>${accuracyRate === null ? '—' : accuracyRate + '%'}</dd></div>
            <div><dt>待复习</dt><dd>${state.wrong.length} 题</dd></div>
          </dl>
          <button class="btn" onclick="go('stats')">查看学习统计</button>
        </section>
        ${quoteCard()}
      </div>
    </div>
    ${studyStripHtml()}`;
  }

  function homeHtml() {
    const a = accuracy(state.history);
    if (activeTheme() === 'y2k') return webcoreHomeHtml(a.rate);
    return `<div class="hero"><div class="home-intro"><div class="eyebrow">READY FOR YOUR NEXT STEP?</div><h1>今日，也向 N1 前进一步。</h1><p>从一个词汇、一段阅读开始。无需登录，答题进度与学习时长会自动保存在本机。</p><button class="btn" onclick="go('practice')">开始今日练习 →</button>${themeBackgroundPicker()}</div><div class="home-wordmark" style="font-size:72px;opacity:.65">日本語</div></div>${quoteCard()}${studyStripHtml()}<div class="grid section"><div class="card"><div class="sub">今日答题</div><div class="stat">${today().length} <small style="font-size:14px">题</small></div><div class="sub">每天一点，积累更稳</div></div><div class="card"><div class="sub">累计正确率</div><div class="stat">${a.rate === null ? '—' : a.rate + '%'}</div><div class="bar"><div class="fill" style="width:${a.rate || 0}%"></div></div><div class="sub">${a.total} 次已作答</div></div><div class="card"><div class="sub">错题待复习</div><div class="stat">${state.wrong.length} <small style="font-size:14px">题</small></div><button class="btn secondary" onclick="go('wrong')">复习错题 →</button></div></div>${quickStartHtml()}`;
  }
  function calendarDayKey(day) {
    return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
  }

  function startOfStudyWeek(key) {
    const day = new Date(`${key}T12:00:00`);
    day.setDate(day.getDate() - (day.getDay() + 6) % 7);
    return day;
  }

  let calendarCursor = new Date(); calendarCursor.setDate(1);
  let selectedDay = calendarDayKey(new Date());
  function shiftCalendar(delta) {
    selectCalendarDay(calendarDayKey(new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() + delta, 1)));
  }
  function selectCalendarDay(day) {
    selectedDay = day;
    const selected = new Date(`${day}T12:00:00`);
    calendarCursor = new Date(selected.getFullYear(), selected.getMonth(), 1);
    renderCalendar();
  }
  function shiftStudyWeek(delta) {
    const day = new Date(`${selectedDay}T12:00:00`);
    day.setDate(day.getDate() + delta * 7);
    const key = calendarDayKey(day);
    if (delta > 0 && startOfStudyWeek(key) > startOfStudyWeek(calendarDayKey(new Date()))) return;
    selectCalendarDay(key);
    document.getElementById(delta < 0 ? 'study-week-prev' : 'study-week-next')?.focus?.();
  }
  function showCurrentStudyWeek() {
    selectCalendarDay(calendarDayKey(new Date()));
    document.getElementById('study-week-current')?.focus?.();
  }

  function weeklyStudyHtml() {
    const monday = startOfStudyWeek(selectedDay);
    const currentMonday = startOfStudyWeek(calendarDayKey(new Date()));
    const days = ['一', '二', '三', '四', '五', '六', '日'].map((weekday, i) => {
      const day = new Date(monday);
      day.setDate(day.getDate() + i);
      const key = calendarDayKey(day);
      return { key, weekday, label: `${day.getMonth() + 1}/${day.getDate()}`, seconds: dailySeconds(key) };
    });
    const peak = Math.max(...days.map(day => day.seconds));
    const total = days.reduce((sum, day) => sum + day.seconds, 0);
    const step = Math.max(300, Math.ceil(peak / 1200) * 300);
    const ceiling = step * 4;
    const ticks = [4, 3, 2, 1, 0];
    const axisLabel = tick => `${tick * step / 60}`;
    return `<section class="card section study-week" aria-labelledby="study-week-title">
      <div class="study-week-heading">
        <div><h2 id="study-week-title">每周学习时长</h2><p class="sub">${days[0].key} 至 ${days[6].key} · 合计 <strong>${formatDuration(total, false)}</strong></p></div>
        <div class="row">
          <button type="button" id="study-week-prev" class="btn outline mini-btn" onclick="shiftStudyWeek(-1)">上周</button>
          <button type="button" id="study-week-current" class="btn outline mini-btn" onclick="showCurrentStudyWeek()">本周</button>
          <button type="button" id="study-week-next" class="btn outline mini-btn" onclick="shiftStudyWeek(1)" ${monday >= currentMonday ? 'disabled' : ''}>下周</button>
        </div>
      </div>
      <div class="study-week-unit">分钟</div>
      <div class="study-week-chart">
        <div class="study-week-scale" aria-hidden="true">${ticks.map((tick, i) =>
          `<span style="top:${i * 25}%">${axisLabel(tick)}</span>`).join('')}</div>
        <div class="study-week-plot">
          <div class="study-week-lines" aria-hidden="true">${ticks.map((_, i) =>
            `<span style="top:${i * 25}%"></span>`).join('')}</div>
          <div class="study-week-days">${days.map(day => {
            const exact = formatDuration(day.seconds, false);
            const amount = day.seconds >= 60 ? Math.floor(day.seconds / 60) + '分' : day.seconds + '秒';
            return `<button type="button" class="study-week-day" aria-label="${day.key}，周${day.weekday}，${exact}" aria-pressed="${day.key === selectedDay}" title="${exact}" onclick="selectCalendarDay('${day.key}')">
              <span class="study-week-column"><span class="study-week-duration">${amount}</span><span class="study-week-bar" style="--bar-height:${day.seconds / ceiling * 100}%"></span></span>
              <span class="study-week-date"><strong>周${day.weekday}</strong><small>${day.label}</small></span>
            </button>`;
          }).join('')}</div>
        </div>
      </div>
      ${total ? '' : '<p class="sub study-week-empty">这周暂无学习记录。</p>'}
    </section>`;
  }
  function calendarHtml() {
    const y = calendarCursor.getFullYear(), m = calendarCursor.getMonth(), first = new Date(y, m, 1).getDay();
    const days = new Date(y, m + 1, 0).getDate(), now = date();
    const cells = Array.from({ length: first }, () => '<div class="day empty"></div>');
    for (let d = 1; d <= days; d++) {
      const key = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const count = state.history.filter(x => x.day === key).length, seconds = dailySeconds(key);
      cells.push(`<button class="day ${count ? 'done' : ''} ${key === now ? 'today' : ''} ${key === selectedDay ? 'selected' : ''}" onclick="selectCalendarDay('${key}')" aria-label="${key}，${count} 题，${formatDuration(seconds, true)}"><div class="num">${d}</div><div class="day-time">${seconds ? formatDuration(seconds, true) : count ? count + ' 题' : '—'}</div></button>`);
    }
    while (cells.length % 7) cells.push('<div class="day empty"></div>');
    const selectedItems = state.history.filter(x => x.day === selectedDay), sa = accuracy(selectedItems);
    return `<div class="split section"><div class="card"><div class="calendar-toolbar"><button class="btn outline mini-btn" onclick="shiftCalendar(-1)" aria-label="上个月">←</button><div class="calendar-title">${y} 年 ${m + 1} 月</div><button class="btn outline mini-btn" onclick="shiftCalendar(1)" aria-label="下个月">→</button></div><div class="calendar">${['日', '一', '二', '三', '四', '五', '六'].map(w => `<div class="weekday">${w}</div>`).join('')}${cells.join('')}</div><div class="calendar-legend"><span><i class="dot done"></i>有学习记录</span><span><i class="dot"></i>未学习</span><span>蓝框为今天</span></div></div><div class="card"><h2>${selectedDay}</h2><div class="stat">${formatDuration(dailySeconds(selectedDay), true)}</div><p class="sub">当日有效学习时长</p><div class="grid section" style="grid-template-columns:1fr 1fr"><div><div class="sub">作答</div><h3>${sa.total} 次</h3></div><div><div class="sub">正确率</div><h3>${sa.rate === null ? '—' : sa.rate + '%'}</h3></div></div>${quoteCard()}<button class="btn section" onclick="go('practice')">开始练习 →</button></div></div>`;
  }
  function statsHtml() {
    const a = accuracy(state.history), active = new Set(state.history.map(x => x.day).filter(Boolean));
    const byType = ['vocab', 'grammar', 'reading'].map(t => {
      const list = state.history.filter(x => Q[x.id] && Q[x.id][0] === t), r = accuracy(list);
      return { t, list, r };
    });
    return `<div class="grid"><div class="card"><div class="sub">累计答题</div><div class="stat">${a.total}</div><div class="sub">已提交的作答次数</div></div><div class="card"><div class="sub">累计正确率</div><div class="stat">${a.rate === null ? '—' : a.rate + '%'}</div><div class="sub">答对 ${a.ok} 次</div></div><div class="card"><div class="sub">打卡天数</div><div class="stat">${active.size}</div><div class="sub">有作答记录的自然日</div></div></div>${studyStripHtml()}<div class="split section"><div class="card"><h2>年度考试正确率</h2><p class="sub">按实际作答日期，将 7–12 月分成每个月独立统计。</p>${examAccuracyHtml()}</div><div class="card"><h2>题型正确率</h2>${byType.map(({ t, r }) => `<p class="sub">${{ vocab: '文字・語彙', grammar: '文法', reading: '読解' }[t]} · ${r.total} 次 · ${r.rate === null ? '暂无数据' : r.rate + '%'}</p><div class="bar"><div class="fill" style="width:${r.rate || 0}%"></div></div>`).join('')}<div class="warning section">这里的正确率仅反映本原创题库的作答表现，不是 JLPT 官方预测分。旧记录若缺少有效日期，将不进入月度统计。</div><button class="btn outline section" onclick="go('calendar')">查看完整日历 →</button></div></div>`;
  }
  function themeOptionsHtml() {
    return THEMES.map(t => `<button class="theme-option ${activeTheme() === t.id ? 'active' : ''} ${unlocked(t.id) ? '' : 'locked'}" onclick="selectTheme('${t.id}')" ${unlocked(t.id) ? '' : 'disabled'}><span class="lock-badge">${unlocked(t.id) ? (activeTheme() === t.id ? '使用中' : '已解锁') : '🔒 ' + t.hours + 'h'}</span><div class="theme-swatch swatch-${t.id === 'light' ? 'light' : t.id}"></div><div class="theme-name">${t.name}</div><div class="theme-desc">${t.desc}</div></button>`).join('');
  }
  function customEditorHtml() {
    if (!unlocked('custom')) return `<div class="warning section">累计学习 15 小时后解锁自定义装饰。当前 ${formatDuration(totalSeconds(), true)}，还差 ${formatDuration(Math.max(0, 15 * HOUR - totalSeconds()), true)}。</div>`;
    const c = customTheme();
    return `<div class="section"><h2>DIY 装饰工作台</h2><p class="sub">用简单的话描述你想要的改变，或直接选择颜色、贴纸和图片。所有改动都会自动保存。</p><div class="form"><label for="theme-description">一句话描述</label><input id="theme-description" maxlength="120" placeholder="例如：改成温柔的粉色，加一点梦幻星星" value="${enhEsc(c.description || '')}" oninput="describeTheme(this.value)"><div class="help-text">支持识别：粉／橙／绿／黄／杏、可爱／温柔／梦幻／清爽／复古、星星／花朵／月亮，以及暖色 #RRGGBB 色值（不含蓝紫色）。没有识别到颜色时保留当前配色。</div><div class="editor-row"><label>背景色 A<input class="color-input" type="color" value="${c.a}" onchange="updateCustom('a',this.value)"></label><label>背景色 B<input class="color-input" type="color" value="${c.b}" onchange="updateCustom('b',this.value)"></label></div><label>按钮与强调色<input class="color-input" type="color" value="${c.accent}" onchange="updateCustom('accent',this.value)"></label><div><div class="sub">点选贴纸</div><div class="sticker-row">${STICKERS.map(s => `<button class="sticker ${c.stickers.includes(s) ? 'active' : ''}" onclick="toggleSticker('${s}')" aria-label="贴纸 ${s}">${s}</button>`).join('')}</div></div><label class="upload-label">上传图片，拼贴背景（最多 6 张，自动压缩保存）<input type="file" accept="image/png,image/jpeg,image/webp" multiple onchange="uploadCollage(event)"></label><div class="collage-list">${c.collage.map((src, i) => `<div><img class="collage-thumb" src="${src}" alt="拼贴图片 ${i + 1}"><button class="btn outline mini-btn" onclick="removeCollage(${i})">移除</button></div>`).join('')}</div><div class="custom-preview" id="custom-preview"><strong>你的 N1 小天地</strong><div>${c.stickers.map(s => `<span style="font-size:26px;margin-left:5px">${s}</span>`).join('')}</div></div><div class="row"><button class="btn" onclick="applyCustomTheme()">应用并预览</button><button class="btn outline" onclick="resetCustom()">恢复默认装饰</button></div></div></div>`;
  }
  const AVATAR_OPTIONS = {
    skin: ['瓷白', '蜜桃', '暖棕', '深棕', '金棕', '红棕'],
    hair: ['齐肩短发', '双马尾', '长直发', '短卷发', '双丸子', '侧边辫'],
    dye: ['莓果粉', '栗子棕', '墨黑', '雾霾蓝', '薄荷绿', '奶油金', '葡萄紫'],
    face: ['微笑', '眨眼', '脸红', '困困脸', '大笑'],
    top: ['水手上衣', '星星卫衣', '机车夹克', '针织开衫', '短袖球衣', '蝴蝶结衬衫'],
    bottom: ['百褶裙', '喇叭裤', '短裤', '格纹裙', '工装裤'],
    shoes: ['玛丽珍', '厚底靴', '运动鞋', '高帮球鞋', '丝带鞋'],
    accessory: ['无', '星星发夹', '蝴蝶结', '耳机', '圆眼镜', '月亮发夹', '珍珠耳饰']
  };
  const AVATAR_PRESETS = [
    { name: '草莓汽水', parts: { hair: 1, face: 2, top: 1, bottom: 3, shoes: 4, accessory: 2 } },
    { name: '午夜电台', parts: { skin: 2, hair: 2, dye: 6, top: 2, bottom: 4, shoes: 1, accessory: 3 } },
    { name: '薄荷校园', parts: { skin: 1, hair: 4, dye: 4, top: 3, bottom: 0, shoes: 2, accessory: 4 } },
    { name: '奶油派对', parts: { skin: 3, hair: 5, dye: 5, face: 4, top: 5, bottom: 3, shoes: 4, accessory: 6 } }
  ];
  const AVATAR_LABELS = { skin: '肤色', hair: '发型', dye: '发色', face: '表情', top: '上衣', bottom: '下装', shoes: '鞋子', accessory: '配饰' };

  function normalizeAvatar(value) {
    return Object.fromEntries(Object.entries(AVATAR_OPTIONS).map(([key, options]) => {
      const index = value?.[key];
      return [key, Number.isInteger(index) && index >= 0 && index < options.length ? index : 0];
    }));
  }

  function avatarAvailable() {
    return !session && activeTheme() === 'y2k' && (page === 'home' || page === 'settings');
  }

  function avatarStudioHtml() {
    if (!avatarAvailable()) return '';
    const avatar = state.settings.avatar;
    return `<section class="avatar-studio section" aria-labelledby="avatar-title">
      <h2 id="avatar-title">${glitterTitle('wardrobe', '像素衣柜')}</h2>
      <div class="avatar-presets" aria-label="套装">
        ${AVATAR_PRESETS.map((preset, index) => `<button type="button" onclick="applyAvatarPreset(${index})">${preset.name}</button>`).join('')}
      </div>
      <div class="avatar-workspace">
        <div id="avatar-stage" class="avatar-stage">
          <span class="avatar-backdrop" aria-hidden="true"></span>
          <canvas id="avatar-canvas" width="36" height="54" role="img" aria-label="当前角色造型">当前角色造型</canvas>
        </div>
        <div class="avatar-controls">
          ${Object.entries(AVATAR_OPTIONS).map(([key, options]) => `<label for="avatar-${key}">${AVATAR_LABELS[key]}
            <select id="avatar-${key}" onchange="updateAvatar('${key}',this.selectedIndex)">
              ${options.map((label, index) => `<option ${avatar[key] === index ? 'selected' : ''}>${label}</option>`).join('')}
            </select></label>`).join('')}
          <div class="avatar-actions">
            <button type="button" onclick="randomizeAvatar()">随机搭配</button>
            <button type="button" onclick="resetAvatar()">恢复默认</button>
          </div>
        </div>
      </div>
      <p class="avatar-status">造型自动保存在本机</p>
    </section>`;
  }

  function drawAvatar() {
    const avatar = state.settings.avatar;
    const canvas = document.getElementById('avatar-canvas');
    const output = canvas?.getContext?.('2d');
    if (!output) return;
    const source = document.createElement('canvas');
    source.width = 48;
    source.height = 72;
    const ctx = source.getContext('2d');
    if (!ctx) return;
    const ink = '#39304f';
    const [skin, shade] = [['#ffe4cf','#de9c89'], ['#ffd0a9','#d99073'], ['#c88b67','#9b594b'], ['#8f5948','#633b38'], ['#e2ad77','#af7451'], ['#ab6d55','#773f38']][avatar.skin];
    const [hair, shine] = [['#ac628e','#e6a3c5'], ['#724937','#b77a55'], ['#443950','#776780'], ['#516c9f','#8facdb'], ['#428971','#93d9b5'], ['#bc9045','#f2d68b'], ['#73569b','#b497dd']][avatar.dye];
    const [top, trim] = [['#7797d0','#e5f3ff'], ['#d280aa','#ffe0ef'], ['#4e4b6c','#a6a5d2'], ['#78ae97','#e3f7e6'], ['#cd674b','#fff0cb'], ['#d9b8e3','#865991']][avatar.top];
    const rect = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };

    // Hair behind the body, then clothing, then the face and fringe.
    const hairBack = [
      [[11, 12, 26, 21]],
      [[6, 14, 9, 25], [33, 14, 9, 25]],
      [[10, 13, 28, 30]],
      [[9, 12, 30, 16], [12, 8, 24, 22]],
      [[8, 5, 9, 9], [32, 5, 9, 9]],
      [[11, 13, 26, 20], [32, 22, 5, 22], [30, 37, 6, 10]]
    ][avatar.hair];
    hairBack.forEach(([x,y,w,h]) => {
      rect(ink,x,y,w,h);
      rect(hair,x+1,y+1,w-2,h-2);
      rect(shine,x+2,y+3,2,h-7);
    });

    rect(shade, 21, 27, 6, 8);
    rect(shade, 11, 40, 5, 10);
    rect(shade, 32, 40, 5, 10);
    rect(skin, 12, 40, 3, 8);
    rect(skin, 33, 40, 3, 8);
    [17, 26].forEach(x => {
      rect(shade, x, 48, 6, 16);
      rect(skin, x+1, 49, 4, 14);
    });

    const bottom = ['#685e9d', '#465b86', '#ac628e', '#b46589', '#69775f'][avatar.bottom];
    rect(ink, 15, 45, 18, 5);
    if (avatar.bottom === 0 || avatar.bottom === 3) {
      rect(ink, 13, 49, 22, 8);
      rect(bottom, 14, 49, 20, 7);
      [17, 22, 28].forEach(x => rect(avatar.bottom === 3 ? '#f4c4d8' : '#ab9ed4', x, 51, 1, 5));
      if (avatar.bottom === 3) rect('#edafc9', 14, 53, 20, 1);
    } else {
      const hem = avatar.bottom === 2 ? 54 : 63;
      [15, 25].forEach(x => {
        rect(ink, x, 49, 8, hem-49);
        rect(bottom, x+1, 49, 6, hem-50);
        rect('#a4a9d1', x+2, 51, 1, hem-52);
        if (avatar.bottom === 4) rect('#9baa8d', x+2, 54, 4, 3);
      });
    }
    [15, 25].forEach(x => {
      const sole = ['#593755', '#4d4664', '#7496ce', '#b26683', '#8466ba'][avatar.shoes];
      const y = [1, 3].includes(avatar.shoes) ? 60 : 63;
      rect(ink, x, y, 8, 69-y);
      rect(sole, x+1, y+1, 6, 67-y);
      rect('#f5e7fd', x+1, avatar.shoes === 2 ? 67 : y+1, 6, 1);
      if (avatar.shoes === 4) rect('#f5e7fd', x+3, y, 2, 4);
    });

    rect(ink, 12, 34, 24, 7);
    rect(ink, 15, 33, 18, 14);
    rect(top, 13, 35, 22, 5);
    rect(top, 16, 34, 16, 12);
    rect(trim, 20, 34, 8, 2);
    rect(trim, 23, 36, 2, avatar.top === 2 ? 9 : 4);
    if (avatar.top === 1) {
      rect(trim, 20, 40, 8, 2);
      rect(trim, 23, 38, 2, 6);
    }

    if (avatar.top === 3) [39, 42, 45].forEach(y => rect(trim, 23, y, 1, 1));
    if (avatar.top === 4) rect(trim, 18, 40, 12, 2);
    if (avatar.top === 5) rect(trim, 20, 37, 8, 2);

    rect(ink, 13, 9, 22, 18);
    rect(ink, 16, 7, 16, 23);
    rect(skin, 14, 13, 20, 12);
    rect(skin, 17, 13, 14, 16);
    rect(shade, 18, 28, 12, 1);
    rect(hair, 14, 10, 20, 5);
    rect(hair, 17, 8, 14, 3);
    rect(hair, 14, 13, 5, 6);
    rect(hair, 19, 13, 4, 3);
    rect(hair, 29, 14, 5, 5);
    rect(shine, 17, 10, 11, 1);
    [18, 27].forEach(x => {
      const eyeHeight = avatar.face === 3 || (avatar.face === 1 && x === 27) ? 1 : 4;
      rect(ink, x, 20, 3, eyeHeight);
      if (eyeHeight > 1) rect('#fff', x+1, 20, 1, 1);
    });
    rect('#a85069', 23, 26, 3, avatar.face === 4 ? 2 : 1);
    if (avatar.face === 2) {
      rect('#e787a0', 16, 24, 4, 2);
      rect('#e787a0', 29, 24, 4, 2);
    }
    if (avatar.accessory === 1) {
      rect('#fff1a9', 27, 10, 7, 2);
      rect('#fff1a9', 29, 8, 2, 6);
    } else if (avatar.accessory === 2) {
      rect('#f290b9', 26, 8, 9, 4);
      rect('#ffe2ed', 29, 9, 3, 2);
    } else if (avatar.accessory === 3) {
      rect('#9ca6ee', 15, 7, 18, 2);
      rect('#9ca6ee', 11, 17, 4, 8);
      rect('#9ca6ee', 33, 17, 4, 8);
    } else if (avatar.accessory === 4) {
      [16, 26].forEach(x => {
        rect('#634774', x+1, 18, 6, 1);
        rect('#634774', x+1, 24, 6, 1);
        rect('#634774', x, 19, 1, 5);
        rect('#634774', x+7, 19, 1, 5);
      });
      rect('#634774', 23, 20, 3, 1);
    } else if (avatar.accessory === 5) {
      rect('#ffe3a7', 29, 9, 2, 6);
      rect('#ffe3a7', 31, 13, 4, 2);
    } else if (avatar.accessory === 6) {
      [13, 33].forEach(x => rect('#fff4e5', x, 25, 2, 3));
    }
    output.clearRect(0, 0, canvas.width, canvas.height);
    output.imageSmoothingEnabled = false;
    output.drawImage(source, 0, 0, canvas.width, canvas.height);
  }

  function updateAvatar(key, index) {
    if (!Object.hasOwn(AVATAR_OPTIONS, key)) return;
    storeAvatar({ ...state.settings.avatar, [key]: index });
  }

  function storeAvatar(value) {
    if (!avatarAvailable()) return;
    const avatar = normalizeAvatar(value);
    state.settings.avatar = avatar;
    save();
    for (const [key, index] of Object.entries(avatar)) {
      const select = document.getElementById(`avatar-${key}`);
      if (select) select.selectedIndex = index;
    }
    drawAvatar();
  }

  function randomizeAvatar() {
    storeAvatar(Object.fromEntries(Object.entries(AVATAR_OPTIONS).map(([key, options]) => [key, Math.floor(Math.random() * options.length)])));
  }

  function applyAvatarPreset(index) {
    const preset = AVATAR_PRESETS[index];
    if (preset) storeAvatar(preset.parts);
  }

  function resetAvatar() { storeAvatar(null); }

  function settingsHtml() {
    return `<div class="split"><div class="card"><h2>本地资料</h2><div class="form"><label for="nickname">显示昵称</label><input id="nickname" maxlength="25" value="${enhEsc(state.name)}"><button class="btn" onclick="state.name=$('nickname').value.trim()||'学习者';save();alert('已保存')">保存昵称</button><button class="btn secondary" onclick="exportData()">导出学习数据 JSON</button><label for="importfile">导入学习数据 JSON</label><input type="file" accept="application/json" id="importfile" onchange="importData(event)"></div></div><div class="card"><h2>数据保存方式</h2><div class="tag">本机自动保存</div><p class="sub">无需登录。学习记录、学时和装饰保存在此浏览器中；换设备或清除浏览器数据前，请先导出 JSON 备份。已审核题库会自动在线更新。</p><p class="sub">累计有效学习：<strong>${formatDuration(totalSeconds(), true)}</strong></p><button class="btn outline" onclick="if(confirm('确定删除本机全部学习数据？')){localStorage.removeItem(dbKey);location.reload()}">清除本机数据</button></div></div><div class="card section"><h2>外观与装饰</h2><p class="sub">基础浅色始终可用。学习时长达到门槛后自动解锁对应主题。</p><div class="theme-grid">${themeOptionsHtml()}</div>${themeBackgroundPicker()}${avatarStudioHtml()}${customEditorHtml()}</div>`;
  }
  function renderCalendar() { $('app').innerHTML = shell('学习日历', '每一次学习都有迹可循。点击日期查看当天时长、作答和正确率。', `<div class="grid"><div class="card"><div class="sub">累计学习</div><div class="stat">${formatDuration(totalSeconds(), true)}</div></div><div class="card"><div class="sub">本月学习</div><div class="stat">${formatDuration(Object.entries(state.dailyStudy).filter(([d]) => d.startsWith(`${calendarCursor.getFullYear()}-${String(calendarCursor.getMonth() + 1).padStart(2, '0')}`)).reduce((sum, [, s]) => sum + s, 0), true)}</div></div><div class="card"><div class="sub">本月打卡</div><div class="stat">${new Set(state.history.filter(x => String(x.day || '').startsWith(`${calendarCursor.getFullYear()}-${String(calendarCursor.getMonth() + 1).padStart(2, '0')}`)).map(x => x.day)).size} <small style="font-size:14px">天</small></div></div></div>${weeklyStudyHtml()}${calendarHtml()}`); }
  function renderEnhanced() {
    if (session) { applyTheme(); renderQuestion(); return; }
    applyTheme();
    const app = $('app');
    if (page === 'home') app.innerHTML = shell('你的 N1 学习空间', '少一点压力，多一点扎实的进步。', homeHtml());
    else if (page === 'calendar') renderCalendar();
    else if (page === 'stats') app.innerHTML = shell('学习统计', '答题、时长与分年度考试正确率，一目了然。学习记录保存在当前设备。', statsHtml());
    else if (page === 'settings') {
      app.innerHTML = shell('设置与数据', '无需账号，学习记录自动保存在当前设备。', settingsHtml());
    }
    else app.innerHTML = shell({ practice: '题库练习', exam: '模拟考试', wrong: '错题本' }[page] || 'N1 LAB', page === 'practice' ? '选择题型，开始训练。当前为原创示范题与已审核在线题库。' : page === 'exam' ? '独立原创笔试练习；不包含听力，不代表 JLPT 官方模拟分数。' : '重新挑战做错的题，巩固薄弱知识点。', originalContent(page));
    if (avatarAvailable()) drawAvatar();
  }
  function originalContent(p) {
    if (p === 'practice') return `<div class="grid">${[['all', '混合练习', '所有题型随机混合'], ['vocab', '文字・語彙', '词汇及表达'], ['grammar', '文法', '高级语法'], ['reading', '読解', '短篇阅读理解']].map(([t, n, d]) => `<button class="tile" onclick="startPractice('${t}')"><strong>${n}</strong><span>${d} · ${t === 'all' ? availableIds().length : availableIds().filter(id => Q[id]?.[0] === t).length} 题</span></button>`).join('')}</div><div class="card section"><h2>练习说明</h2><p class="sub">每题提交后可查看正确答案与中文解析；错题自动加入错题本。每次练习顺序会打乱，题目可重复练习。</p></div>`;
    if (p === 'exam') return `<div class="split"><div class="card"><span class="tag">TIMED MOCK</span><h2 style="margin-top:15px">限时笔试模拟</h2><p class="sub">从当前题库抽取最多 20 道题，限时 30 分钟；交卷后统一查看答案和正确率。</p><button class="btn" onclick="startExam()">开始限时模拟 →</button></div><div class="card"><h2>最近成绩</h2>${state.examHistory.length ? state.examHistory.slice(-4).reverse().map(x => `<div class="listitem">${x.day} · ${x.ok}/${x.total} 题正确 · ${x.total ? Math.round(x.ok / x.total * 100) : 0}%</div>`).join('') : '<p class="sub">暂无考试记录。</p>'}<div class="warning section">没有听力和正式标定数据，不能可靠换算 JLPT 官方尺度得分。</div></div></div>`;
    if (p === 'wrong') return `<div class="card"><h2>待复习 · ${state.wrong.length} 题</h2>${state.wrong.length ? `<div class="row"><button class="btn" onclick="startWrong()">复习全部错题 →</button><button class="btn outline" onclick="if(confirm('清空错题本？')){state.wrong=[];save();render()}">清空错题本</button></div><div class="list section">${state.wrong.filter(id => Q[id]).map(id => `<div class="listitem"><span class="tag">${Q[id][1]}</span>　${enhEsc(Q[id][2].slice(0, 65))}</div>`).join('')}</div>` : '<p class="sub">目前没有错题。答错的题目会自动出现在这里。</p>'}</div>`;
    return '';
  }
  function selectTheme(id) {
    if (!unlocked(id)) { alert(`累计学习 ${THEMES.find(t => t.id === id).hours} 小时后解锁`); return; }
    state.settings.theme = id; localStorage.setItem(THEME_KEY, id); save(); applyTheme(); render();
  }
  function describeTheme(text) {
    const c = customTheme(), value = String(text || ''); c.description = value.slice(0, 120);
    for (const [word, colors] of Object.entries(COLOR_WORDS)) { if (value.toLowerCase().includes(word)) { c.a = colors[0]; c.b = colors[1]; break; } }
    const hex = value.match(/#[0-9a-f]{6}/i); if (hex) c.accent = hex[0];
    const picks = [];
    if (/星|star/i.test(value)) picks.push('⭐');
    if (/花|樱|flower/i.test(value)) picks.push('🌸');
    if (/月|moon/i.test(value)) picks.push('🌙');
    if (/云|天空/i.test(value)) picks.push('☁️');
    if (/爱心|蝴蝶结|可爱/i.test(value)) picks.push('🎀');
    if (picks.length) c.stickers = [...new Set([...c.stickers, ...picks])].slice(0, 6);
    state.settings.customTheme = c; save(); applyCustomTheme();
  }
  function applyCustomTheme() {
    state.settings.theme = 'custom'; localStorage.setItem(THEME_KEY, 'custom'); save(); applyTheme();
    const preview = $('custom-preview'); if (preview) { preview.style.background = customTheme().a; if (preview.lastElementChild) preview.lastElementChild.innerHTML = customTheme().stickers.map(s => `<span style="font-size:26px;margin-left:5px">${s}</span>`).join(''); }
  }
  function updateCustom(key, value) {
    if (!['a', 'b', 'accent'].includes(key) || !isValidHex(value)) return;
    customTheme()[key] = value; save(); applyCustomTheme();
    const other = document.querySelectorAll('.color-input'); if (key === 'a' && other[0]) other[0].value = value; if (key === 'b' && other[1]) other[1].value = value;
  }
  function toggleSticker(sticker) {
    const c = customTheme(); c.stickers = c.stickers.includes(sticker) ? c.stickers.filter(s => s !== sticker) : [...c.stickers, sticker].slice(0, 6); save(); applyCustomTheme(); render();
  }
  function resetCustom() {
    if (!confirm('恢复默认自定义装饰？已上传的拼贴图片会被移除。')) return;
    state.settings.customTheme = defaultCustom(); save(); applyCustomTheme(); render();
  }
  function removeCollage(index) { customTheme().collage.splice(index, 1); save(); applyCustomTheme(); render(); }
  function uploadCollage(event) {
    const files = [...(event.target.files || [])].slice(0, Math.max(0, 6 - customTheme().collage.length));
    if (!files.length) return;
    let pending = files.length;
    files.forEach(file => {
      if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 12 * 1024 * 1024) { if (--pending === 0) render(); return; }
      const reader = new FileReader();
      reader.onload = () => {
        const image = new Image();
        image.onload = () => {
          const canvas = document.createElement('canvas'), scale = Math.min(1, 480 / Math.max(image.width, image.height));
          canvas.width = Math.max(1, Math.round(image.width * scale)); canvas.height = Math.max(1, Math.round(image.height * scale));
          canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
          customTheme().collage.push(canvas.toDataURL('image/jpeg', 0.76)); save(); if (--pending === 0) { applyCustomTheme(); render(); }
        };
        image.onerror = () => { if (--pending === 0) render(); };
        image.src = reader.result;
      };
      reader.onerror = () => { if (--pending === 0) render(); };
      reader.readAsDataURL(file);
    });
  }
  // Keep the original practice/exam actions, but flush active time before they write or clear state.
  const originalCheck = check, originalFinishExam = finishExam, originalFinishPractice = finishPractice, originalGo = go;
  check = function () { tickStudy(); return originalCheck(); };
  finishExam = function () { tickStudy(); return originalFinishExam(); };
  finishPractice = function () { tickStudy(); return originalFinishPractice(); };
  go = function (target) { flushStudy(); return originalGo(target); };
  importData = function (event) {
    flushStudy();
    const file = event.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        if (!Array.isArray(imported.history) || !Array.isArray(imported.wrong) || !Array.isArray(imported.examHistory)) throw Error('格式不匹配');
        if (!confirm('导入将覆盖当前本地学习记录，继续吗？')) return;
        state = { ...initial, ...imported }; migrateState(); save(); applyTheme(); render(); alert('导入成功');
      } catch (error) { alert('导入失败：' + error.message); }
    };
    reader.readAsText(file);
  };
  migrateState();
  if (!navs.some(([p]) => p === 'calendar')) navs.splice(4, 0, ['calendar', '▣', '学习日历']);
  let lastStudyTick = Date.now();
  setInterval(() => { const elapsed = tickStudy(); if (elapsed) save(); }, 10000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flushStudy(); else lastStudyTick = Date.now(); });
  window.addEventListener('beforeunload', flushStudy);
  window.addEventListener('pagehide', flushStudy);
  // Expose pure helpers and UI actions for regression tests and inline handlers.
  Object.assign(globalThis, { n1Enhancements: { accuracy, examAccuracyGroups, totalSeconds, totalHours, dailySeconds, dailyQuote, formatDuration, activeTheme, unlocked, customTheme, migrateState, THEMES }, selectTheme, setGlassBackground, setY2kColor, uploadWallpaper, resetWallpaper, updateAvatar, randomizeAvatar, applyAvatarPreset, resetAvatar, describeTheme, applyCustomTheme, updateCustom, toggleSticker, resetCustom, removeCollage, uploadCollage, shiftCalendar, selectCalendarDay, shiftStudyWeek, showCurrentStudyWeek, tickStudy, flushStudy });
  render = renderEnhanced;
  const requestedPage = typeof location !== 'undefined' ? location.hash.slice(1) : '';
  if (navs.some(([id]) => id === requestedPage)) page = requestedPage;
  menu(); render();
