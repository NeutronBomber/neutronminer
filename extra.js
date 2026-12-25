(function () {
  const st = document.createElement('style');
  st.textContent = `
    #note{z-index:50}
    nav{z-index:30}
    nav button{font-size:9.5px}
    #view{cursor:pointer;user-select:none;touch-action:manipulation}
    .fast-badge{display:inline-block;margin-top:4px;padding:2px 8px;font-size:10px;letter-spacing:1px;color:#031522;background:linear-gradient(90deg,#ffe58a,#ffb81f);font-weight:700}
    .tap-pop{position:absolute;pointer-events:none;font-weight:700;font-size:14px;color:#8ff6ff;text-shadow:0 0 8px #00f0ff;z-index:10;animation:tapUp .7s ease-out forwards}
    @keyframes tapUp{0%{opacity:1;transform:translate(-50%,0) scale(1)}100%{opacity:0;transform:translate(-50%,-42px) scale(1.15)}}
    .wallet-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 0 10px;padding:9px 12px}
    .wallet-bar b{font-size:13px;display:block}
    .wallet-bar small{color:#8fa3cc;font-size:11px}
    .pvp-box{display:block;text-align:center;padding:18px 14px}
    .pvp-box h2{margin:0 0 8px;color:#8ff6ff;letter-spacing:2px;text-transform:uppercase}
    .pvp-tag{display:inline-block;margin:6px 0 12px;padding:4px 12px;font-size:11px;font-weight:700;letter-spacing:2px;color:#ffe58a;border:1px solid rgba(255,211,77,.5);background:rgba(255,184,31,.12)}
    .pvp-box ul{text-align:left;padding-left:18px;font-size:13px;line-height:1.6;color:#dbe7ff}
    .star{display:inline-block!important}
    #chestList,#packList,#levelList,.paid{display:block!important}
    #taskList .card:last-child{display:flex!important}
  `;
  document.head.appendChild(st);

  const FAST_HOURS = 72, FAST_MULT = 3;
  if (!s.started) { s.started = Date.now(); save(); }
  const fastLeftMs = () => Math.max(0, s.started + FAST_HOURS * 3600000 - Date.now());

  const readout = document.querySelector('.readout');
  if (readout) {
    readout.firstChild.textContent = 'MINING POWER · TAP SHIP';
    const fb = document.createElement('span');
    fb.id = 'fastBadge';
    readout.appendChild(fb);
  }

  const walletBar = document.createElement('div');
  walletBar.className = 'card wallet-bar';
  walletBar.innerHTML = '<div><b>TON Wallet</b><small id="walletStatus">Connect to receive future Neutron Coins</small></div><div id="ton-connect"></div>';
  $('s0').prepend(walletBar);

  const aboutBox = document.querySelector('#s3 .about > div');
  if (aboutBox) {
    const firstLi = aboutBox.querySelector('ol li');
    if (firstLi) firstLi.textContent = 'Tap your spaceship to mine faster, and your crew mines automatically—even while you are away (3 to 15 hours, depending on your ship).';
    const missionB = [...aboutBox.querySelectorAll('b')].find(b => b.textContent.includes('Your mission'));
    if (missionB) {
      missionB.textContent = 'Your mission & Real Neutron Coin';
      const p = document.createElement('p');
      p.innerHTML = 'After players mine <b>10,000,000,000 Neutron Coins</b>, the <b>real Neutron Coin</b> is coming to Telegram! Players can own the Neutron Coins they mined through the game in their connected TON wallet.';
      missionB.insertAdjacentElement('afterend', p);
    }
    const goalNote = aboutBox.querySelector('.goal .note');
    if (goalNote) goalNote.textContent = 'Fast Start (3x speed) lasts for your first 3 days. Deeper rock gets harder as you earn more.';
  }

  const pvp = document.createElement('div');
  pvp.className = 'screen';
  pvp.id = 's6';
  pvp.innerHTML = `
    <div class="card pvp-box"><div>
      <h2>PvP Arena</h2>
      <span class="pvp-tag">COMING SOON</span>
      <p>Challenge other Space Captains in real-time battles!</p>
      <ul>
        <li><b>1v1 Mining Races:</b> Out-mine your rival before time runs out.</li>
        <li><b>Sector Raids:</b> Defend your cargo and raid enemy ships.</li>
        <li><b>NC Wagers:</b> Win bonus Neutron Coins and climb the ranks.</li>
      </ul>
      <button class="big" disabled>PvP Mode · Coming Soon</button>
    </div></div>
  `;
  $('s5').insertAdjacentElement('afterend', pvp);

  const nav = document.querySelector('nav');
  const pvpBtn = document.createElement('button');
  pvpBtn.textContent = 'PvP';
  nav.insertBefore(pvpBtn, nav.children[4]);
  nav.querySelectorAll('button').forEach((b, i) => {
    b.onclick = () => {
      nav.querySelectorAll('button').forEach((x, j) => x.classList.toggle('on', i === j));
      [0, 1, 4, 2, 6, 5, 3].forEach((id, j) => $('s' + id).classList.toggle('on', i === j));
    };
  });

  $('view').onclick = e => {
    const before = value();
    mine(4 * speed);
    const gained = Math.max(0, value() - before);
    if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred('light');
    const rect = $('view').getBoundingClientRect();
    const pop = document.createElement('span');
    pop.className = 'tap-pop';
    pop.textContent = gained >= 1 ? '+' + fmt(gained) + ' NC' : '+ORE';
    pop.style.left = (e.clientX ? e.clientX - rect.left : rect.width / 2) + 'px';
    pop.style.top = (e.clientY ? e.clientY - rect.top : rect.height / 2) + 'px';
    $('view').appendChild(pop);
    setTimeout(() => pop.remove(), 700);
    draw(); save();
  };

  starBuy = function (give) {
    tick();
    give();
    draw();
    save();
  };
  starButtons.forEach((b, i) => {
    b.onclick = () => {
      if (i !== s.crew) return;
      if (aboard() >= capacity()) return say('Ship full', 'Get a better ship first.');
      tick(); s.crew++; draw(); save();
    };
  });

  const _origDraw = draw;
  draw = function () {
    speed = fastLeftMs() > 0 ? FAST_MULT : 1;
    _origDraw();
    $('rate').textContent = fmt(rate() * speed) + ' NC/H';
    const fl = fastLeftMs();
    const fb = $('fastBadge');
    if (fb) fb.innerHTML = fl > 0 ? '<span class="fast-badge">⚡ FAST START ' + FAST_MULT + 'X · ' + Math.ceil(fl / 3600000) + 'H LEFT</span>' : '';
  };
  draw();

  const tcScript = document.createElement('script');
  tcScript.src = 'https://unpkg.com/@tonconnect/ui@latest/dist/tonconnect-ui.min.js';
  tcScript.onload = () => {
    const manifestUrl = location.protocol === 'https:'
      ? new URL('tonconnect-manifest.json', location.href).href
      : 'https://neutronbomber.github.io/neutronminer/tonconnect-manifest.json';
    try {
      const tonUI = new TON_CONNECT_UI.TonConnectUI({ manifestUrl, buttonRootId: 'ton-connect' });
      const updateWallet = wallet => {
        if (wallet && wallet.account) {
          const a = wallet.account.address;
          $('walletStatus').textContent = 'Connected: ' + a.slice(0, 4) + '...' + a.slice(-4);
        } else {
          $('walletStatus').textContent = 'Connect to receive future Neutron Coins';
        }
      };
      tonUI.onStatusChange(updateWallet);
      updateWallet(tonUI.wallet);
    } catch (e) {
      $('walletStatus').textContent = 'Wallet ready once hosted on HTTPS';
    }
  };
  tcScript.onerror = () => {
    $('ton-connect').innerHTML = '<button onclick="say(\'TON Wallet\', \'Wallet connect loads automatically when online.\')">Connect</button>';
  };
  document.head.appendChild(tcScript);
})();
