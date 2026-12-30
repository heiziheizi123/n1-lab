const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync(new URL('../index.html', `file://${__filename}`), 'utf8');
const enhancementScript = fs.readFileSync(new URL('../assets/enhancements.js', `file://${__filename}`), 'utf8');
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)]
  .map(match => match[1])
  .filter(Boolean);

function createApp() {
  const elements = new Map();
  const element = id => {
    if (!elements.has(id)) elements.set(id, { id, innerHTML: '', value: '', hidden: false, style: { setProperty() {}, removeProperty() {}, cssText: '' }, dataset: {}, remove() { this.hidden = true; } });
    return elements.get(id);
  };
  const storage = new Map();
  const context = {
    console,
    structuredClone,
    Math,
    Date,
    JSON,
    Blob,
    confirm: () => true,
    alert: () => {},
    setInterval: () => 1,
    clearInterval: () => {},
    setTimeout: () => 1,
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key)
    },
    URL: { createObjectURL: () => 'blob:test', revokeObjectURL: () => {} },
    document: {
      hidden: false,
      getElementById: element,
      createElement: () => ({ click() {}, style: { setProperty() {}, removeProperty() {}, cssText: '' } }),
      querySelector: () => ({ setAttribute() {} }),
      addEventListener() {},
      body: { dataset: {}, style: { setProperty() {}, removeProperty() {} } },
      documentElement: { style: { setProperty() {} } }
    },
    window: { scrollTo() {}, addEventListener() {} }
  };
  context.window.window = context.window;
  context.window.localStorage = context.localStorage;
  vm.createContext(context);
  vm.runInContext(`${scripts[0]}\n${enhancementScript}\n;globalThis.__app={Q,state:()=>state,session:()=>session,page:()=>page,startPractice,startWrong,choose,check,next,startExam,finishExam,go,availableIds,addCloudQuestions,shuffled,fullOrder};`, context);
  return { ...context.__app, elements, storage, enhancements: context.n1Enhancements, context };
}

test('all inline and enhancement JavaScript compiles', () => {
  [...scripts, enhancementScript].forEach(script => assert.doesNotThrow(() => new Function(script)));
});

test('learner page is public and keeps admin authentication separate', () => {
  assert.doesNotMatch(html, /id="n1-auth"|signInWithPassword|n1-logout/);
  assert.match(html, /无需登录/);
  assert.match(html, /本机自动保存/);
  assert.match(fs.readFileSync(new URL('../admin.html', `file://${__filename}`), 'utf8'), /getUser\(\)/);
});

test('practice flow records answers and updates wrong-book state', () => {
  const app = createApp();
  app.startPractice('vocab');
  const session = app.session();
  assert.equal(session.mode, 'practice');
  const id = session.ids[0];
  const q = app.Q[id];
  const correctIndex = q.slice(3, 7).indexOf(q[7]);
  const wrongIndex = (correctIndex + 1) % 4;
  app.choose(wrongIndex);
  assert.match(app.elements.get('app').innerHTML, /choice selected/);
  assert.doesNotMatch(app.elements.get('app').innerHTML, /提交答案<\/button>\s*<button[^>]+disabled/);
  app.check();
  assert.equal(app.state().history.length, 1);
  assert.equal(app.state().history[0].ok, false);
  assert.ok(app.state().wrong.includes(id));
  assert.match(app.elements.get('app').innerHTML, /回答错误/);
  assert.match(app.elements.get('app').innerHTML, /下一题/);
  assert.ok(app.storage.has('n1lab-v01'));
});

test('exam flow produces a result and persists exam history', () => {
  const app = createApp();
  app.startExam();
  const session = app.session();
  assert.equal(session.mode, 'exam');
  const id = session.ids[0];
  const q = app.Q[id];
  session.answers[id] = q.slice(3, 7).indexOf(q[7]);
  app.finishExam();
  assert.equal(app.state().examHistory.length, 1);
  assert.equal(app.state().examHistory[0].total, session.ids.length);
});

test('approved cloud questions can extend the local question pool', () => {
  const app = createApp();
  const before = app.availableIds().length;
  app.addCloudQuestions([{ id: 12345, category: 'grammar', subtype: '文法', stem: '例文（　）。', choices: ['A', 'B', 'C', 'D'], answer_index: 2, explanation: '说明' }]);
  assert.equal(app.availableIds().length, before + 1);
});

test('reviewing a wrong answer correctly removes it from the wrong book', () => {
  const app = createApp();
  app.startPractice('grammar');
  const firstSession = app.session();
  const id = firstSession.ids[0];
  const q = app.Q[id];
  const correctIndex = q.slice(3, 7).indexOf(q[7]);
  app.choose((correctIndex + 1) % 4);
  app.check();
  assert.ok(app.state().wrong.includes(id));
  app.go('wrong');
  app.startWrong();
  const review = app.session();
  review.pos = review.ids.indexOf(id);
  app.choose(correctIndex);
  app.check();
  assert.ok(!app.state().wrong.includes(id));
});

test('structured ordering metadata remains machine-verifiable', () => {
  const app = createApp();
  const q = ['grammar', '文の組み立て', '私は ＿＿ ＿＿ ★ ＿＿。', 'ことを', '彼が', '知っていた', '来る', 'ことを', '解说\n[[N1_ORDER_V1:["彼が","来る","ことを","知っていた"]]]'];
  assert.deepEqual(Array.from(app.fullOrder(q)), [1, 3, 0, 2]);
});

test('navigation clears an active non-exam practice session', () => {
  const app = createApp();
  app.startPractice('reading');
  assert.ok(app.session());
  app.go('stats');
  assert.equal(app.session(), null);
  assert.equal(app.page(), 'stats');
});

test('exam accuracy is separated by answer year and July-December month', () => {
  const app = createApp();
  app.state().history = [
    { day: '2026-07-05', ok: true }, { day: '2026-07-20', ok: false },
    { day: '2026-12-06', ok: true }, { day: '2025-11-30', ok: false },
    { day: '2026-06-30', ok: true }, { day: 'bad-date', ok: true }, { ok: true }
  ];
  const groups = app.enhancements.examAccuracyGroups();
  assert.deepEqual(JSON.parse(JSON.stringify(Array.from(groups, ([key, rows]) => [key, app.enhancements.accuracy(rows)]))), [
    ['2026-12', { total: 1, ok: 1, rate: 100 }],
    ['2026-07', { total: 2, ok: 1, rate: 50 }],
    ['2025-11', { total: 1, ok: 0, rate: 0 }]
  ]);
  assert.equal(app.enhancements.accuracy([]).rate, null);
});

test('study time unlocks glass at 10h, y2k at 11h and custom at 15h', () => {
  const app = createApp();
  assert.equal(app.enhancements.activeTheme(), 'light');
  app.state().studySeconds = 10 * 3600;
  assert.equal(app.enhancements.unlocked('glass'), true);
  assert.equal(app.enhancements.unlocked('y2k'), false);
  app.state().studySeconds = 11 * 3600;
  assert.equal(app.enhancements.unlocked('y2k'), true);
  assert.equal(app.enhancements.unlocked('custom'), false);
  app.state().studySeconds = 15 * 3600;
  assert.equal(app.enhancements.unlocked('custom'), true);
  app.state().settings.theme = 'custom';
  assert.equal(app.enhancements.activeTheme(), 'custom');
});

test('daily study time and natural-language custom decoration persist automatically', () => {
  const app = createApp();
  app.context.describeTheme('改成温柔的粉色，加一点梦幻星星 #345678');
  const custom = app.enhancements.customTheme();
  assert.equal(custom.a, '#ffe3ef');
  assert.equal(custom.accent, '#345678');
  assert.ok(custom.stickers.includes('⭐'));
  assert.ok(app.storage.get('n1lab-v01').includes('customTheme'));
  app.context.document.hidden = true;
  const before = app.enhancements.totalSeconds();
  app.context.tickStudy();
  assert.equal(app.enhancements.totalSeconds(), before);
});

test('calendar, daily encouragement and themed assets are wired into the page', () => {
  const app = createApp();
  app.go('calendar');
  assert.match(app.elements.get('app').innerHTML, /学习日历/);
  assert.match(app.elements.get('app').innerHTML, /当日有效学习时长/);
  app.go('home');
  assert.match(app.elements.get('app').innerHTML, /每日鼓励/);
  app.go('settings');
  assert.match(app.elements.get('app').innerHTML, /DIY 装饰工作台|累计学习 15 小时后解锁/);
  assert.match(html, /assets\/enhancements.css/);
  assert.match(html, /assets\/enhancements.js/);
});

test('mobile controls and tactile button feedback are present', () => {
  assert.match(html, /position:fixed;left:0;right:0;bottom:0/);
  assert.match(html, /justify-items:center/);
  assert.match(html, /\.nav span\{font-size:12px/);
  assert.match(html, /button:active:not\(:disabled\)/);
  assert.match(html, /tap-pulse/);
  assert.match(html, /aria-current/);
  assert.match(html, /id="n1-load-status" role="status" aria-live="polite"/);
  assert.match(html, /label for="nickname"/);
  assert.match(html, /label for="importfile"/);
  assert.match(html, /prefers-reduced-motion/);
});


test('Y2K wardrobe unlocks with the theme and saves validated outfits', () => {
  const app = createApp();
  app.go('settings');
  assert.doesNotMatch(app.elements.get('app').innerHTML, /像素衣柜/);
  app.state().studySeconds = 11 * 3600;
  app.context.selectTheme('y2k');
  assert.match(app.elements.get('app').innerHTML, /像素衣柜/);

  let painted = 0;
  const output = { clearRect() {}, drawImage() {}, imageSmoothingEnabled: true };
  app.context.document.getElementById('avatar-canvas').getContext = () => output;
  app.context.document.createElement = () => ({
    getContext: () => ({ fillRect() { painted++; } })
  });
  app.context.updateAvatar('hair', 2);
  assert.ok(painted > 0);
  assert.equal(output.imageSmoothingEnabled, false);
  assert.match(app.elements.get('app').innerHTML, /class="avatar-backdrop"/);
  assert.doesNotMatch(app.elements.get('app').innerHTML, /id="avatar-backdrop"/);
  assert.equal(JSON.parse(app.storage.get('n1lab-v01')).settings.avatar.hair, 2);

  app.state().settings.avatar = { shoes: 999, dye: 3 };
  app.enhancements.migrateState();
  assert.equal(app.state().settings.avatar.shoes, 0);
  assert.equal(app.state().settings.avatar.dye, 3);
  app.context.resetAvatar();
  assert.equal(app.state().settings.avatar.dye, 0);

  app.context.selectTheme('light');
  assert.doesNotMatch(app.elements.get('app').innerHTML, /像素衣柜/);
  app.context.updateAvatar('hair', 2);
  assert.equal(app.state().settings.avatar.hair, 0);
});

test('wardrobe is exclusive to Y2K and shares outfits between home and settings', () => {
  const app = createApp();
  assert.equal(app.enhancements.activeTheme(), 'light');
  assert.doesNotMatch(app.elements.get('app').innerHTML, /像素衣柜/);
  app.state().studySeconds = 15 * 3600;
  for (const theme of ['glass', 'custom']) {
    app.context.selectTheme(theme);
    assert.doesNotMatch(app.elements.get('app').innerHTML, /像素衣柜/);
    app.go('settings');
    assert.doesNotMatch(app.elements.get('app').innerHTML, /像素衣柜/);
    app.go('home');
  }
  app.context.selectTheme('y2k');
  assert.match(app.elements.get('app').innerHTML, /像素衣柜/);
  assert.match(app.elements.get('app').innerHTML, /奶油派对/);

  app.context.applyAvatarPreset(3);
  assert.equal(app.state().settings.avatar.hair, 5);
  assert.equal(app.state().settings.avatar.accessory, 6);
  assert.equal(JSON.parse(app.storage.get('n1lab-v01')).settings.avatar.accessory, 6);

  app.go('settings');
  assert.match(app.elements.get('app').innerHTML, /<option selected>侧边辫/);
  app.context.updateAvatar('shoes', 4);
  app.go('home');
  assert.match(app.elements.get('app').innerHTML, /<option selected>丝带鞋/);
});

test('theme wallpapers are saved separately and can be reset', async () => {
  const app = createApp();
  app.state().studySeconds = 11 * 3600;
  let imageData = 'data:image/jpeg;base64,YQ==';
  app.context.Image = class {
    naturalWidth = 1500;
    naturalHeight = 1000;
    async decode() {}
  };
  app.context.document.createElement = () => ({
    getContext: () => ({ fillRect() {}, drawImage() {} }),
    toDataURL: () => imageData
  });
  const file = { type: 'image/jpeg', size: 2000 };

  app.context.selectTheme('glass');
  assert.match(app.elements.get('app').innerHTML, /上传背景/);
  await app.context.uploadWallpaper({ files: [file] });
  assert.equal(app.context.document.body.dataset.hasWallpaper, 'true');

  app.context.selectTheme('y2k');
  assert.equal(app.context.document.body.dataset.hasWallpaper, 'false');
  imageData = 'data:image/jpeg;base64,Yg==';
  await app.context.uploadWallpaper({ files: [file] });
  assert.equal(JSON.parse(app.storage.get('n1lab-v01')).settings.wallpapers.y2k, imageData);

  app.context.selectTheme('glass');
  assert.equal(app.state().settings.wallpapers.glass, 'data:image/jpeg;base64,YQ==');
  app.context.resetWallpaper();
  assert.equal(app.context.document.body.dataset.hasWallpaper, 'false');
  assert.equal(app.state().settings.wallpapers.y2k, imageData);
});

test('Y2K palette persists and rejects unsupported colors', () => {
  const app = createApp();
  app.state().studySeconds = 11 * 3600;
  app.context.selectTheme('y2k');
  assert.match(app.elements.get('app').innerHTML, /网页配色/);
  assert.match(app.elements.get('app').innerHTML, /width="36" height="54"/);
  app.context.setY2kColor('mint');
  app.context.setY2kColor('unknown');
  assert.equal(app.context.document.body.dataset.y2kColor, 'mint');
  assert.equal(JSON.parse(app.storage.get('n1lab-v01')).settings.y2kColor, 'mint');
  app.context.selectTheme('glass');
  assert.doesNotMatch(app.elements.get('app').innerHTML, /网页配色/);
  app.context.selectTheme('y2k');
  assert.match(app.elements.get('app').innerHTML, /value="mint" selected/);
});

test('Webcore directory links to the six learning destinations', () => {
  const app = createApp();
  assert.doesNotMatch(app.elements.get('app').innerHTML, /webcore-directory/);
  app.state().studySeconds = 11 * 3600;
  app.context.selectTheme('y2k');
  const home = app.elements.get('app').innerHTML;
  assert.equal((home.match(/class="webcore-shortcut"/g) || []).length, 6);
  for (const category of ['vocab', 'grammar', 'reading']) {
    assert.ok(home.includes(`onclick="startPractice('${category}')"`));
  }
  for (const page of ['exam', 'wrong', 'calendar']) {
    assert.ok(home.includes(`class="webcore-shortcut" onclick="go('${page}')"`));
  }
});

test('calendar charts Monday through Sunday across month and year boundaries', () => {
  const app = createApp();
  app.state().dailyStudy = { '2024-12-30': 1200, '2025-01-01': 600, '2025-01-05': 30 };
  app.go('calendar');
  app.context.selectCalendarDay('2025-01-01');
  const week = app.elements.get('app').innerHTML.split('id="study-week-title"')[1].split('</section>')[0];
  assert.match(week, /2024-12-30 至 2025-01-05/);
  assert.match(week, /30 分钟 30 秒/);
  assert.equal((week.match(/class="study-week-day"/g) || []).length, 7);
  assert.match(week, /2024-12-30，周一，20 分钟 0 秒/);
  assert.match(week, /2025-01-05，周日，0 分钟 30 秒/);
  assert.match(week, /--bar-height:100%/);
  app.context.shiftStudyWeek(-1);
  assert.match(app.elements.get('app').innerHTML, /2024-12-23 至 2024-12-29/);
  assert.match(app.elements.get('app').innerHTML, /这周暂无学习记录/);
});
