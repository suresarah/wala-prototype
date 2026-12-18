// ---------- Ring 1 only (the proposed MVP): /ring1/ → ?mvp=1#/t ----------
// Tester mode with a shorter story: Sarah asks people she already knows, Ana says yes, visits Bear, and
// Sarah thanks her. No neighbors, pros, payments or insurance wording. Does nothing without ?mvp=1.

const RING1 = new URLSearchParams(location.search).get('mvp') === '1';

if (RING1) (() => {
  // swap text inside an existing screen; warns if the original copy changes and a swap stops matching
  const patch = (id, pairs, optional = false) => {
    const base = SCREENS[id].render;
    SCREENS[id] = { ...SCREENS[id], render: () => pairs.reduce((h, [from, to]) => {
      const out = h.replace(from, to); if (out === h && !optional) console.warn('ring1: no match in ' + id, from); return out;
    }, base()) };
  };
  const nav = () => `<nav class="navbar">${[['house', 'Home'], ['paw', STG.pet || 'Bear'], ['message', 'Messages'], ['user', 'Profile']]
    .map(([i, n], k) => `<a class="${k ? '' : 'on'}" ${k ? `data-toast="${esc(n)} isn’t part of this prototype"` : ''}><span class="ico">${icon(i, 18)}</span>${esc(n)}</a>`).join('')}</nav>`;
  const R1 = { people: { Megan: true, Chris: true, Ana: true }, thanks: 'Just say thank you' };
  const FOLKS = [['Megan', 'Next door · has a spare key', 'M', 'pbutter'], ['Chris', 'Friend · walks Bear on Tuesdays', 'C', ''], ['Ana', 'Your sister · 20 minutes away', 'A', '']];
  const DEFAULT_UPDATE = { text: 'All good! He ate all his breakfast, had a sniff around the yard, and he’s napping by the window.', chips: ['🍽 Ate', '🌿 Potty break', '😌 Calm'], flag: false };

  // ---- Sarah ----
  SCREENS['st-start'] = { ...SCREENS['st-start'], name: 'Start', render: () => `<div class="s"><div class="body">
      <i class="logo" style="width:72px;height:32px;background-color:var(--peri)"></i>
      <h1 class="h1" style="margin-top:20px;font-size:30px">Who are we looking out for?</h1>
      <p class="intro muted">Wala helps you ask the people you already trust to look in on your pet.</p>
      <div class="lbl">Your pet’s first name</div>
      <input class="field" id="stgPet" value="${esc(STG.pet)}" aria-label="Pet's first name">
      <div class="lbl">They’re a…</div>
      <div class="pills" data-single id="stgKind">${['Dog', 'Cat', 'Something else'].map(k => `<span class="pill lg chip ${k === STG.kind ? 'on' : ''}">${k}</span>`).join('')}</div>
      <div class="card rowx" style="margin-top:20px"><span class="ring" style="background:var(--pbutter)">${icon('people', 18)}</span><div><div class="strong">Only people you choose</div><div class="sub">Friends, family, the neighbor with your spare key. Strangers never see your pet or your home.</div></div></div>
      <div class="foot"><button class="btn" data-act="stgStart">Get started</button></div>
    </div></div>` };

  SCREENS['st-phone'] = { ...SCREENS['st-phone'], name: 'Phone is your login', render: () => `<div class="s">
    ${hdr('Set up your account', 'Just your phone number', 'st-start')}
    <div class="body">
      <h1 class="h1">What’s your number?</h1>
      <p class="intro muted">No password. We’ll text you a code.</p>
      <div class="lbl">Mobile number</div>
      <input class="field" id="stgPhone" value="${esc(STG.phone)}" aria-label="Mobile number" inputmode="tel">
      <div class="lbl">Code we texted</div>
      <div class="otp" id="otp">${'<span></span>'.repeat(6)}</div>
      <div class="foot"><button class="btn" data-go="st-pet">Continue</button></div>
    </div></div>` };

  SCREENS['st-pet'] = { ...SCREENS['st-pet'], name: 'About your pet', render: () => `<div class="s">
    ${hdr(`${stgPet()}’s page`, 'Only your people can see this', 'st-phone')}
    <div class="body">
      <div class="rowx c"><img src="assets/bear.jpg" alt="" class="stg-photo"><div><div class="h2">${stgPet()}</div><div class="pills" style="margin-top:6px">${pill('9 yrs', 'sm')}${pill(STG.kind === 'Dog' ? 'German Shepherd' : esc(STG.kind), 'sm')}</div></div></div>
      <h2 class="h2" style="margin-top:20px">One thing a helper should know?</h2>
      <div class="card stg-line"><textarea id="stgLine" rows="3" aria-label="One thing a helper should know">${esc(STG.line)}</textarea></div>
      <div class="note rowx">${icon('info', 18)}<div><b>That’s enough for now.</b> You can add food, meds and vet details before the first visit.</div></div>
      <div class="foot"><button class="btn" data-act="stgPetDone">Save and continue</button></div>
    </div></div>` };

  SCREENS['r1-people'] = { name: 'Add your people', render: () => `<div class="s">
    ${hdr(`${stgPet()}’s circle`, 'The people you’d trust with your keys', 'st-pet')}
    <div class="body">
      <p class="intro">Who already knows ${stgPet()}? Nobody hears from us until you ask for help.</p>
      <div class="lbl">From your contacts</div>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">${FOLKS.map(([n, s, i, c]) => `<div class="opt ${R1.people[n] ? 'selected' : ''}" data-act="r1Person" data-k="${n}"><span class="box ${R1.people[n] ? 'on' : ''}">${R1.people[n] ? icon('check', 14) : ''}</span>${av(i, 's36 ' + c)}<div class="grow"><div class="strong">${n}</div><div class="sub">${s}</div></div></div>`).join('')}</div>
      <div class="card pblue rowx">${icon('message')}<div><div class="strong">They don’t need the app</div><div class="sub" style="color:var(--ink)">They get a text and can answer from there. They can say no, and they can opt out any time.</div></div></div>
      <div class="foot"><button class="btn" data-act="r1PeopleDone">Add to ${stgPet()}’s circle</button></div>
    </div></div>` };

  SCREENS['st-home'] = { ...SCREENS['st-home'], name: 'Home', render: () => `<div class="s">
    <div class="body">
      <div class="rowx c"><div class="grow"><div class="small muted">Tuesday, Nov 24</div><div class="h1">Hi Sarah</div></div>${av('S', 'pbutter')}</div>
      <button class="btn" style="margin-top:16px" data-go="who">${icon('people', 18)}Ask someone to help with ${stgPet()}</button>
      <div class="card"><div class="rowx c"><div class="ttl lg grow">${stgPet()}’s circle</div><a class="link" style="font-size:13px" data-go="r1-people">Edit</a></div>
        <div class="divide" style="margin-top:8px">${FOLKS.filter(f => R1.people[f[0]]).map(([n, s, i, c]) => `<div class="rowx c">${av(i, 's36 ' + c)}<div class="grow"><div class="strong">${n}</div><div class="sub">${s}</div></div></div>`).join('')}</div></div>
      <div class="card rowx c"><img src="assets/bear.jpg" alt="" class="stg-photo" style="width:56px;height:56px;border-radius:14px"><div class="grow"><div class="strong">Good to know about ${stgPet()}</div><div class="sub">${esc(STG.line)}</div></div></div>
      <div class="lbl">Coming up</div>
      <div class="card fill"><div class="sub">No visits planned yet.</div></div>
    </div>${nav()}</div>` };

  SCREENS.who = { ...SCREENS.who, name: 'Ask your circle', render: () => `<div class="s">
    ${hdr('Ask for help', `Drop-ins for ${stgPet()}`, 'st-home')}
    <div class="body">
      <div class="lbl">When</div>
      <div class="card divide">${[['Sat Nov 28', '8 am + 6 pm'], ['Sun Nov 29', '8 am + 6 pm']].map(([d, t]) => `<div class="rowx c">${icon('calendar')}<div class="grow"><div class="strong">${d}</div><div class="sub">${t} · breakfast, dinner pill, a short walk</div></div></div>`).join('')}</div>
      <div class="lbl">Who gets asked</div>
      <div class="card divide">${FOLKS.filter(f => R1.people[f[0]]).map(([n, s, i, c]) => `<div class="rowx c">${av(i, 's36 ' + c)}<div class="grow"><div class="strong">${n}</div><div class="sub">${s}</div></div></div>`).join('')}</div>
      <button class="opt tap" style="text-align:left;margin-top:12px" data-go="voice-ask"><span class="ring" style="width:36px;height:36px;background:var(--peri);color:var(--white)">${icon('mic', 18)}</span><div class="grow"><div class="strong">Or just say what you need</div><div class="sub">“Drop-ins for Bear Sunday, morning and evening”</div></div>${icon('next', 18)}</button>
      <div class="foot"><button class="btn" data-act="sarahAsk">Ask my circle</button><div class="small muted" style="text-align:center">We’ll text them. Anyone can say no.</div></div>
    </div></div>` };

  SCREENS.status = { ...SCREENS.status, name: 'Who can help', render: () => `<div class="s">
    ${hdr(`Asking ${stgPet()}’s circle`, 'Drop-ins · Sat Nov 28 – Sun Nov 29', 'who')}
    <div class="body">
      <div class="card pbutter"><div class="h2">Megan can do Saturday.</div><div class="sub" style="font-size:13px">Sunday is still open.</div></div>
      <div class="lbl">Answers so far</div>
      <div class="card divide">
        <div class="rowx c">${av('M', 's36 pbutter')}<div class="grow"><div class="strong">Megan</div><div class="small" style="color:var(--grass)">Yes to Saturday</div></div>${chk('done')}</div>
        <div class="rowx c">${av('C', 's36')}<div class="grow"><div class="strong">Chris</div><div class="small muted">Away for Thanksgiving</div></div></div>
        <div class="rowx c tap" data-go="lock" data-tr="up">${av('A', 's36')}<div class="grow"><div class="strong">Ana</div><div class="small muted">No reply yet</div></div>${chk('wait')}</div>
      </div>
      <div class="foot"><button class="btn" data-go="lock">Remind Ana</button></div>
    </div></div>`, after: undefined };

  // ---- Ana ----
  patch('thread', [[' $40, or call it a favor. Your call.', ' Totally your call.']]);
  patch('request', [['$40, or call it a favor', 'It’s a favor, and it’s fine to say no']]);
  patch('pick', [[/<div class="lbl">Thank-you<\/div>\s*<div class="pills" data-single>[\s\S]*?<\/div>/, '']]);
  patch('confirmed', [
    [/ · \$(40|20)<\/div>/, '</div>'],
    [/<div class="card peri"[\s\S]*?(?=<div class="foot">)/, ''],
    [/<div class="foot">[\s\S]*?<\/button><\/div>/, '<div class="foot"><button class="btn" data-go="agreement">Sign the sit agreement</button></div>']
  ]);
  const signed = () => `<div class="s">${urlbar('wala.app/a/7Q2K')}<div class="body">
      <div class="card pgrass" style="border-radius:28px;padding:20px">${chk('done')}<div class="h1" style="font-size:24px;margin-top:12px">Signed. You’re all set for Sunday.</div><div style="margin-top:6px">Sarah has a copy. Your door code arrives Saturday at 9 am.</div></div>
      <div class="foot"><button class="btn" data-go="r1-door">Done</button></div></div></div>`;
  SCREENS.agreement = { ...SCREENS.agreement, render: () => L('ana').signedAt ? signed() : `<div class="s">${urlbar('wala.app/a/7Q2K')}<div class="body">
      <h1 class="h1">Before Sunday</h1>
      <p class="muted" style="margin:6px 0 0">So you and Sarah agree on the basics. About 2 minutes.</p>
      <div class="card pbutter"><div class="lbl">Sit agreement · Sun Nov 29</div><div class="ttl lg" style="margin-top:6px">Two drop-ins for Bear · 8 am + 6 pm</div><div class="sub" style="color:var(--ink);margin-top:4px">A favor between you and Sarah.</div></div>
      <div class="lbl">If Bear needs a vet</div>
      <div class="card divide inset">
        <div class="rowx">${icon('medical')}<div class="grow"><div class="strong">You can approve emergency care up to $500</div><div class="sub">Above that, the clinic calls Sarah, then Megan.</div></div></div>
        <div class="rowx">${icon('money')}<div class="grow"><div class="strong">Sarah pays the vet</div><div class="sub">You never cover the cost.</div></div></div>
        <div class="rowx">${icon('location')}<div class="grow"><div class="strong">Elmwood Animal Clinic</div><div class="sub">After hours: Riverside Pet ER</div></div></div>
      </div>
      <div class="lbl">Good to know</div>
      <div class="card divide"><div class="rowx c"><span class="pill pbutter sm">Meds</span><span style="font-size:13px">Rimadyl, 1 tablet with dinner</span></div><div class="rowx c"><span class="pill prust sm">Allergy</span><span style="font-size:13px">Chicken. Check treat labels</span></div></div>
      <div class="lbl">House rules</div>
      <div style="display:flex;flex-direction:column;gap:8px" data-checks>${['I’ll only use the door code during the sit', 'I’ll send a quick update after each visit', 'I’ll call Sarah first if anything feels off'].map(t => `<div class="opt" data-act="toggleCheck"><span class="box"></span><div class="grow" style="font-size:14px">${t}</div></div>`).join('')}</div>
      <div class="lbl">Sign with your full name</div>
      <input class="field" id="signName" placeholder="Your full name" autocomplete="off">
      <div class="foot"><button class="btn" data-act="signAgreement" data-k="ana">Sign agreement</button></div></div></div>` };

  SCREENS['r1-door'] = { name: 'Door code is ready', render: () => `<div class="s">${urlbar('wala.app/k/••••')}<div class="body">
      <div class="pills">${pill('Saturday · 9:00 am', 'pbutter', 'clock')}</div>
      <span class="ring" style="width:56px;height:56px;background:var(--pblue);margin-top:16px">${icon('key', 24)}</span>
      <h1 class="h1" style="margin-top:20px">Bear’s door code is ready</h1>
      <p class="muted" style="margin:6px 0 0">Confirm it’s you to see it. Sarah sees each time it’s opened.</p>
      <div class="card" style="margin-top:20px"><div class="rowx">${icon('clock')}<div><div class="strong">Works until Mon 9 am</div><div class="sub">After that this link stops working by itself.</div></div></div></div>
      <div class="foot"><button class="btn" data-go="r1-code">Text me a code</button></div></div></div>` };
  SCREENS['r1-code'] = { ...SCREENS.verify, name: 'Confirm it’s you' };
  patch('r1-code', [[/<div class="card pblue rowx"[\s\S]*?(?=<div class="foot">)/, '']]);
  patch('verify', [['You’ll verify again before a door code is shown.', 'We’ll check again before showing a door code.']]);
  patch('doorcode', [['data-toast="Wala would call you right back and alert Sarah">Code not working? Call Wala', 'data-toast="This would call Sarah">Code not working? Call Sarah']], true);
  const visit = SCREENS.visit.render;
  SCREENS.visit = { ...SCREENS.visit, render: () => {
    const h = visit().replace('If it’s urgent, call Wala.', 'If it’s urgent, call Sarah or the vet.');
    return (L('ana').updates || []).length && !STATE.visitMore ? h.replace(/<\/div><\/div>\s*$/, '<div class="foot"><button class="btn" data-go="r1-update">Lock up and head home</button></div></div></div>') : h;
  } };

  // ---- Sarah, Sunday ----
  SCREENS['r1-update'] = { name: 'Ana’s update', render: () => {
    const u = (L('ana').updates || []).slice(-1)[0] || DEFAULT_UPDATE;
    return `<div class="s">
    ${hdr('Bear’s Sunday', 'With Ana', 'st-home')}
    <div class="body">
      <div class="card photo"><img class="ph" src="assets/bear.jpg" alt="Bear on his bed"><div class="in">
        <div class="rowx c">${av('A', 's32')}<div class="grow"><div class="strong">Ana · 8:24 am</div><div class="tiny muted">Morning visit done</div></div>${u.flag ? pill('Needs a look', 'prust sm') : pill('All good', 'pgrass sm')}</div>
        <div style="margin-top:10px;font-size:15px;line-height:1.4">“${esc(u.text)}”</div>
        <div class="pills" style="margin-top:10px">${u.chips.map(c => pill(c, 'sm')).join('')}</div></div></div>
      <div class="lbl">Today</div>
      <div class="card divide">
        <div class="rowx c">${chk('done')}<div class="grow"><div class="strong">8:01 am · Door code opened</div><div class="sub">By Ana</div></div></div>
        <div class="rowx c">${chk('done')}<div class="grow"><div class="strong">8:24 am · Morning visit done</div><div class="sub">Breakfast, yard, fresh water</div></div></div>
        <div class="rowx c">${chk('wait')}<div class="grow"><div class="strong">6:00 pm · Dinner + pill</div><div class="sub">Ana again · she gets a reminder at 5:30</div></div></div>
      </div>
      <div class="foot"><button class="btn" data-go="r1-thanks">After tonight: thank Ana</button></div>
    </div></div>`; } };

  SCREENS['r1-thanks'] = { name: 'Thank Ana', render: () => `<div class="s">
    ${hdr('Thank Ana', 'Sunday · 2 visits', 'r1-update')}
    <div class="body">
      <div class="card pbutter"><div class="lbl">Bear’s Sunday</div><div style="margin-top:6px;font-size:15px">Two visits, breakfast and dinner, pill at 6:10 pm.</div></div>
      <div class="lbl">How do you want to say thanks?</div>
      <div data-radio style="display:flex;flex-direction:column;gap:8px" id="r1Thanks">${['Just say thank you', 'Offer to return the favor', 'I’ll sort something out with Ana myself'].map(t => `<div class="opt ${R1.thanks === t ? 'selected' : ''}"><span class="radio"></span><div class="strong">${t}</div></div>`).join('')}</div>
      <div class="lbl">Add a note</div>
      <textarea class="field" aria-label="Note">You’re the best. Bear did his happy spin when I got home.</textarea>
      <div class="foot"><button class="btn" data-act="r1Thanks">Send thanks</button></div>
    </div></div>` };

  // ---- the shorter story (edited in place: tester mode and the journey both read these) ----
  const STORY = [
    ['Sarah sets up', [['st-start', 'sarah', 'A friend told you about Wala. Get started.'],
      ['st-phone', 'sarah', 'Set up your account.'],
      ['st-pet', 'sarah', 'Tell Wala a little about Bear.'],
      ['r1-people', 'sarah', 'Choose the people you’d trust to look after Bear.']]],
    ['Sarah asks', [['st-home', 'sarah', 'You need someone to drop in on Bear on Sat Nov 28 and Sun Nov 29. Ask for help.'],
      ['who', 'sarah', 'Check the details, then send your request.'],
      ['status', 'sarah', 'See who can help. Then nudge the person who hasn’t answered.']]],
    ['Ana answers', [['lock', 'ana', 'Your phone just buzzed. See what it is.'],
      ['thread', 'ana', 'Find out what Sarah is asking you.'],
      ['request', 'ana', 'You’re free on Sunday and happy to help. Tell Sarah.'],
      ['verify', 'ana', 'Confirm it’s really you.'],
      ['confirmed', 'ana', 'Find out what you need to do before Sunday.'],
      ['agreement', 'ana', 'Read the agreement and sign it if you’re comfortable.']]],
    ['Ana visits', [['r1-door', 'ana', 'Find out how you’ll get into Sarah’s house.'],
      ['r1-code', 'ana', 'Confirm it’s you.'],
      ['doorcode', 'ana', 'It’s Sunday, 8 am, and you’re at the door. Let yourself in and start the visit.'],
      ['visit', 'ana', 'Look after Bear, then tell Sarah how it went.']]],
    ['Sarah says thanks', [['r1-update', 'sarah', 'Check how Bear is doing.'],
      ['r1-thanks', 'sarah', 'The weekend went well. Thank Ana.']]]
  ];
  const wipe = (o) => Object.keys(o).forEach(k => delete o[k]);
  [TASKS, THAND, TOVR, TARRIVE, JENTER].forEach(wipe);
  JOURNEY.length = JSTEPS.length = JIDS.length = 0;
  STORY.forEach(([title, steps], ci) => {
    JOURNEY.push({ title, steps: steps.map(([id, who, task]) => [id, who, task]) });
    steps.forEach(([id, who, task]) => { JSTEPS.push({ id, who, note: task, ci }); JIDS.push(id); TASKS[id] = task; });
  });
  Object.assign(THAND, {
    'st-start': ['sarah', 'You’re Sarah', 'You live with Bear, a 9-year-old German Shepherd. Thanksgiving weekend you’ll be away, and Bear needs someone to drop in.'],
    'lock': ['ana', 'Now you’re Ana', 'You’re Sarah’s sister. You don’t use Wala and haven’t heard of it. You’re free this Sunday. Your phone buzzes.'],
    'r1-door': ['ana', 'Still Ana, on Saturday', 'It’s Saturday morning. Wala has texted you a link, and you’ve just opened it.'],
    'r1-update': ['sarah', 'Back to Sarah', 'It’s Sunday morning. You’re away, and you’re wondering how Bear is.']
  });
  TARRIVE['r1-update'] = () => { const u = (L('ana').updates || []).slice(-1)[0] || DEFAULT_UPDATE; banner('Ana · visit update', u.text, ''); };
  TOVR.thread = { go: { sms: 'confirmed' } }; // replying YES by text counts as her answer

  // keep the story consistent when someone skips ahead
  const yes = () => { if (L('ana').stage !== 'yes') act('ana', { stage: 'yes', via: 'web', visits: { am: true, pm: true }, answeredAt: Date.now() }); };
  const sign = () => { yes(); actOnce('ana', 'signedAt'); };
  Object.assign(JENTER, {
    verify: () => { STATE.verifyNext = null; },
    agreement: yes,
    'r1-door': () => { sign(); STATE.codeOpen = false; },
    'r1-code': () => { sign(); STATE.verifyNext = 'doorcode'; },
    doorcode: () => { sign(); STATE.codeOpen = true; },
    visit: sign
  });

  renderTWelcome = () => {
    document.title = 'Wala';
    return `<div class="twel"><div class="twel-card">
      <i class="logo twel-logo"></i>
      <h1>Thanks for trying Wala</h1>
      <p>Wala helps pet owners ask friends and family to look in on their pet, and keeps the details in one place.</p>
      <ul>
        <li>${icon('people', 18)}<span>You’ll play two people in one story: Sarah, who has a dog, and her sister Ana.</span></li>
        <li>${icon('check', 18)}<span>Each step gives you a short task at the top. Do it the way you would in a real app.</span></li>
        <li>${icon('message', 18)}<span>Please think out loud. If something’s confusing, that’s exactly what we want to hear.</span></li>
        <li>${icon('next', 18)}<span>Stuck? Tap “Next task”. There are no wrong answers. We’re testing the app, not you.</span></li>
      </ul>
      <p class="tiny muted">About 10 minutes. Names and places are made up, and no texts are really sent. Please don’t enter real door codes or passwords.</p>
      <button class="btn" data-act="tStart">${icon('play', 16)}Start</button>
    </div></div>`;
  };
  const QUESTIONS = ['What confused you, if anything?', 'Would you use this with your own friends and family? Why or why not?', 'Would you feel OK sharing your door code this way?'];
  const end = renderTEnd, results = tResultsText;
  renderTEnd = () => end()
    .replace('Bear’s covered, Dana’s a pro, and you’ve been a huge help.', 'Bear had a great weekend, and you’ve been a huge help.')
    .replace('<details class="tres">', `<div class="card" style="text-align:left"><div class="strong">Three quick questions</div><ol style="margin:8px 0 0;padding-left:20px;line-height:1.5">${QUESTIONS.map(q => `<li>${q}</li>`).join('')}</ol><div class="sub" style="margin-top:8px">Copy your results below, add your answers, and send them to whoever gave you this link.</div></div><details class="tres">`);
  tResultsText = () => results().replace('Wala test results', 'Wala test results (ring 1)') + '\n\n' + QUESTIONS.map((q, i) => `${i + 1}. ${q}\n`).join('\n');

  document.addEventListener('DOMContentLoaded', () => {
    const sayNo = () => { toast('That’s fine in real life. For this test, please say yes'); setTimeout(() => go('request', 'back'), 1400); };
    const voice = ACTS.voiceAnswerSend;
    Object.assign(ACTS, {
      stgStart() {
        const n = document.getElementById('stgPet')?.value.trim(); if (!n) return toast('Add your pet’s first name');
        STG.pet = n; STG.kind = document.querySelector('#stgKind .chip.on')?.textContent.trim() || STG.kind; go('st-phone');
      },
      stgPetDone() { STG.line = document.getElementById('stgLine')?.value.trim() || STG.line; go('r1-people'); },
      r1Person(el) { const k = el.dataset.k; if (k === 'Ana' && R1.people.Ana) return toast('Please keep Ana for this test'); R1.people[k] = !R1.people[k]; rerender(); },
      r1PeopleDone() { toast(`${STG.pet}’s circle is ready`); setTimeout(() => go('st-home'), 600); },
      anaDecline: sayNo, anaLeave: sayNo,
      voiceAnswerSend(...a) { if (document.querySelector('#vaPick .chip.on')?.dataset.k === 'no') return sayNo(); voice(...a); },
      r1Thanks() { R1.thanks = document.querySelector('#r1Thanks .opt.selected')?.textContent.trim() || R1.thanks; toast('Thanks sent to Ana 💛'); setTimeout(() => { location.hash = '#/t/end'; }, 900); }
    });
  });
})();
