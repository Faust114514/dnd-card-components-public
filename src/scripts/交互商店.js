/* D&D 2024 交互式商店与跨币种结算引擎 (v1) */
(() => {
  const host = (typeof window !== 'undefined' && window.top && window.top !== window)
    ? (() => { try { void window.top.document; return window.top; } catch { return window; } })()
    : (typeof window !== 'undefined' ? window : globalThis);
  const doc = host.document;

  const AUTO_SEND_KEY = 'dnd2024_shop_autosend';
  const WEAPON_PRESETS = {
    '短棒': { dmg: '1d4', type: '钝击', stat: '力量' },
    '匕首': { dmg: '1d4', type: '穿刺', stat: '敏捷' },
    '巨棒': { dmg: '1d8', type: '钝击', stat: '力量' },
    '手斧': { dmg: '1d6', type: '挥砍', stat: '力量' },
    '标枪': { dmg: '1d6', type: '穿刺', stat: '力量' },
    '轻锤': { dmg: '1d4', type: '钝击', stat: '力量' },
    '硬头锤': { dmg: '1d6', type: '钝击', stat: '力量' },
    '长棍': { dmg: '1d6', type: '钝击', stat: '力量' },
    '镰刀': { dmg: '1d4', type: '挥砍', stat: '力量' },
    '矛': { dmg: '1d6', type: '穿刺', stat: '力量' },
    '飞镖': { dmg: '1d4', type: '穿刺', stat: '敏捷' },
    '轻弩': { dmg: '1d8', type: '穿刺', stat: '敏捷' },
    '短弓': { dmg: '1d6', type: '穿刺', stat: '敏捷' },
    '投石索': { dmg: '1d4', type: '钝击', stat: '敏捷' },
    '战斧': { dmg: '1d8', type: '挥砍', stat: '力量' },
    '链枷': { dmg: '1d8', type: '钝击', stat: '力量' },
    '长柄刀': { dmg: '1d10', type: '挥砍', stat: '力量' },
    '巨斧': { dmg: '1d12', type: '挥砍', stat: '力量' },
    '巨剑': { dmg: '2d6', type: '挥砍', stat: '力量' },
    '戟': { dmg: '1d10', type: '挥砍', stat: '力量' },
    '骑枪': { dmg: '1d10', type: '穿刺', stat: '力量' },
    '长剑': { dmg: '1d8', type: '挥砍', stat: '力量' },
    '巨锤': { dmg: '2d6', type: '钝击', stat: '力量' },
    '钉头锤': { dmg: '1d8', type: '穿刺', stat: '力量' },
    '长矛': { dmg: '1d10', type: '穿刺', stat: '力量' },
    '刺剑': { dmg: '1d8', type: '穿刺', stat: '敏捷' },
    '弯刀': { dmg: '1d6', type: '挥砍', stat: '敏捷' },
    '短剑': { dmg: '1d6', type: '穿刺', stat: '敏捷' },
    '三叉戟': { dmg: '1d8', type: '穿刺', stat: '力量' },
    '战镐': { dmg: '1d8', type: '穿刺', stat: '力量' },
    '战锤': { dmg: '1d8', type: '钝击', stat: '力量' },
    '鞭': { dmg: '1d4', type: '挥砍', stat: '敏捷' },
    '吹箭筒': { dmg: '1', type: '穿刺', stat: '敏捷' },
    '手弩': { dmg: '1d6', type: '穿刺', stat: '敏捷' },
    '重弩': { dmg: '1d10', type: '穿刺', stat: '敏捷' },
    '长弓': { dmg: '1d8', type: '穿刺', stat: '敏捷' },
    '火铳': { dmg: '1d12', type: '穿刺', stat: '敏捷' },
    '手铳': { dmg: '1d10', type: '穿刺', stat: '敏捷' },
  };
  const ARMOR_PRESETS = {
    '布甲': { armorType: '轻甲', ac: 11, stealthDis: true, dexCap: 99, priceGp: 5 },
    '皮甲': { armorType: '轻甲', ac: 11, stealthDis: false, dexCap: 99, priceGp: 10 },
    '镶钉皮甲': { armorType: '轻甲', ac: 12, stealthDis: false, dexCap: 99, priceGp: 45 },
    '兽皮甲': { armorType: '中甲', ac: 12, stealthDis: false, dexCap: 2, priceGp: 10 },
    '链甲衫': { armorType: '中甲', ac: 13, stealthDis: false, dexCap: 2, priceGp: 50 },
    '鳞甲': { armorType: '中甲', ac: 14, stealthDis: true, dexCap: 2, priceGp: 50 },
    '胸甲': { armorType: '中甲', ac: 14, stealthDis: false, dexCap: 2, priceGp: 400 },
    '半身板甲': { armorType: '中甲', ac: 15, stealthDis: true, dexCap: 2, priceGp: 750 },
    '环甲': { armorType: '重甲', ac: 14, stealthDis: true, dexCap: 0, priceGp: 30 },
    '链甲': { armorType: '重甲', ac: 16, stealthDis: true, dexCap: 0, strReq: 13, priceGp: 75 },
    '板条甲': { armorType: '重甲', ac: 17, stealthDis: true, dexCap: 0, strReq: 15, priceGp: 200 },
    '板甲': { armorType: '重甲', ac: 18, stealthDis: true, dexCap: 0, strReq: 15, priceGp: 1500 },
    '全身板甲': { armorType: '重甲', ac: 18, stealthDis: true, dexCap: 0, strReq: 15, priceGp: 1500 },
    '盾牌': { armorType: '盾牌', ac: 2, stealthDis: false, dexCap: 99, priceGp: 10 },
  };
  const DEFAULT_WEAPON_PRICES_GP = {
    '短棒': 0.1, '匕首': 2, '巨棒': 0.2, '手斧': 5, '标枪': 0.5, '轻锤': 2, '硬头锤': 5, '长棍': 0.2, '镰刀': 1, '矛': 1,
    '飞镖': 0.05, '轻弩': 25, '短弓': 25, '投石索': 0.1, '战斧': 10, '链枷': 10, '长柄刀': 20, '巨斧': 30, '巨剑': 50, '戟': 20,
    '骑枪': 10, '长剑': 15, '巨锤': 10, '钉头锤': 15, '长矛': 5, '刺剑': 25, '弯刀': 25, '短剑': 10, '三叉戟': 5, '战镐': 5,
    '战锤': 15, '鞭': 2, '吹箭筒': 10, '手弩': 75, '重弩': 50, '长弓': 50, '火铳': 500, '手铳': 250,
  };

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const getVault = () => host.__dndAssetVault || globalThis.__dndAssetVault || null;

  // Parse price string like "15gp", "1gp 5sp", "50 银币", "免费" -> copper pieces (cp)
  function parsePriceToCp(raw) {
    const s = String(raw || '').trim();
    if (!s || /^(免费|0|free|无)$/i.test(s)) return 0;
    let totalCp = 0;
    let matched = false;
    const re = /(\d+(?:\.\d+)?)\s*(pp|gp|ep|sp|cp|铂金币|铂金|白金币|白金|金币|金|琥珀币|琥珀|银币|银|铜币|铜)/gi;
    let m;
    while ((m = re.exec(s))) {
      matched = true;
      const val = Number(m[1]) || 0;
      const u = m[2].toLowerCase();
      if (u === 'pp' || u.includes('铂') || u.includes('白金')) totalCp += Math.round(val * 1000);
      else if (u === 'gp' || u.includes('金')) totalCp += Math.round(val * 100);
      else if (u === 'ep' || u.includes('琥珀')) totalCp += Math.round(val * 50);
      else if (u === 'sp' || u.includes('银')) totalCp += Math.round(val * 10);
      else totalCp += Math.round(val);
    }
    if (!matched && /^\d+(?:\.\d+)?$/.test(s)) {
      totalCp = Math.round(Number(s) * 100); // bare number defaults to gp
    }
    return Math.max(0, totalCp);
  }

  function formatCp(cp) {
    const n = Math.max(0, Math.round(Number(cp) || 0));
    if (n === 0) return '免费';
    const gp = Math.floor(n / 100);
    const rem = n % 100;
    const sp = Math.floor(rem / 10);
    const c = rem % 10;
    const parts = [];
    if (gp > 0) parts.push(gp + ' gp');
    if (sp > 0) parts.push(sp + ' sp');
    if (c > 0) parts.push(c + ' cp');
    return parts.join(' ');
  }

  function walletToCp(coins = {}) {
    return (
      (Number(coins.白金 ?? coins.pp) || 0) * 1000 +
      (Number(coins.金币 ?? coins.gp) || 0) * 100 +
      (Number(coins.琥珀 ?? coins.ep) || 0) * 50 +
      (Number(coins.银币 ?? coins.sp) || 0) * 10 +
      (Number(coins.铜币 ?? coins.cp) || 0)
    );
  }

  // Spend or add deltaCp (negative = spend, positive = earn), preserving pp/ep unless needed to break larger coins
  function applyDeltaCpToWallet(coins = {}, deltaCp = 0) {
    let pp = Math.max(0, Math.floor(Number(coins.白金 ?? coins.pp) || 0));
    let gp = Math.max(0, Math.floor(Number(coins.金币 ?? coins.gp) || 0));
    let ep = Math.max(0, Math.floor(Number(coins.琥珀 ?? coins.ep) || 0));
    let sp = Math.max(0, Math.floor(Number(coins.银币 ?? coins.sp) || 0));
    let cp = Math.max(0, Math.floor(Number(coins.铜币 ?? coins.cp) || 0));

    const totalBefore = pp * 1000 + gp * 100 + ep * 50 + sp * 10 + cp;
    const totalAfter = totalBefore + Math.round(deltaCp);
    if (totalAfter < 0) return null; // insufficient funds

    if (deltaCp >= 0) {
      let gain = Math.round(deltaCp);
      gp += Math.floor(gain / 100); gain %= 100;
      sp += Math.floor(gain / 10); gain %= 10;
      cp += gain;
    } else {
      // Try spending from gp/sp/cp pool first without touching pp/ep
      const gscPool = gp * 100 + sp * 10 + cp;
      const cost = Math.round(-deltaCp);
      if (gscPool >= cost) {
        let rem = gscPool - cost;
        gp = Math.floor(rem / 100); rem %= 100;
        sp = Math.floor(rem / 10);
        cp = rem % 10;
      } else {
        // Break ep, then pp as needed
        let pool = gscPool;
        while (pool < cost && ep > 0) { ep--; pool += 50; }
        while (pool < cost && pp > 0) { pp--; pool += 1000; }
        let rem = pool - cost;
        gp = Math.floor(rem / 100); rem %= 100;
        sp = Math.floor(rem / 10);
        cp = rem % 10;
      }
    }

    const out = { ...coins };
    for (const key of ['白金', '金币', '琥珀', '银币', '铜币', 'pp', 'gp', 'ep', 'sp', 'cp']) delete out[key];
    if (pp > 0) out.白金 = pp;
    if (gp > 0) out.金币 = gp;
    if (ep > 0) out.琥珀 = ep;
    if (sp > 0) out.银币 = sp;
    if (cp > 0) out.铜币 = cp;
    return out;
  }

  function normalizeCategory(rawCat, name) {
    const c = String(rawCat || '').trim().toLowerCase();
    const n = String(name || '').trim();
    const baseN = n.replace(/^\+\d+\s*/, '').replace(/\s*\+\d+$/, '').trim();
    if (/武器|weapon/.test(c) || WEAPON_PRESETS[baseN]) return '武器';
    if (/护甲|盾牌|盾|armor|shield/.test(c) || ARMOR_PRESETS[baseN]) return '护甲';
    if (/药水|卷轴|消耗|弹药|食物|饮品|potion|scroll|consumable/.test(c) || /药水|药剂|卷轴|口粮|火油|箭|弩矢/.test(n)) return '消耗品';
    if (/奇物|魔法|戒指|法杖|魔杖|权杖|护符|斗篷|wondrous|magic|ring|staff|wand/.test(c)) return '奇物';
    return '杂物';
  }

  function normalizeRarity(raw) {
    const s = String(raw || '').trim().toLowerCase();
    if (/神器|artifact/.test(s)) return '神器';
    if (/传说|legendary/.test(s)) return '传说';
    if (/极珍稀|very\s*rare/.test(s)) return '极珍稀';
    if (/珍稀|稀有|^rare$/.test(s)) return '珍稀';
    if (/非普通|罕见|uncommon/.test(s)) return '非普通';
    return '普通';
  }

  function rarityColor(r) {
    return ({
      '普通': '#c7ccd6',
      '非普通': '#59d185',
      '珍稀': '#5ea8ff',
      '极珍稀': '#c57bff',
      '传说': '#ffb347',
      '神器': '#ff6b6b',
    })[r] || '#c7ccd6';
  }

  function enrichShopItem(rawItem, idx, discount = 1) {
    const vault = getVault();
    const name = String(rawItem.name || '').trim();
    const magicMatch = name.match(/^\+(\d)\s*(.+)$/) || name.match(/^(.+?)\s*\+(\d)$/);
    const magicBonus = magicMatch ? Number(magicMatch[1].length === 1 && /^\d$/.test(magicMatch[1]) ? magicMatch[1] : magicMatch[2]) || 0 : 0;
    const cleanBaseName = magicMatch ? ( /^\d$/.test(magicMatch[1]) ? magicMatch[2].trim() : magicMatch[1].trim() ) : name;

    const comp = vault?.lookupItem ? (vault.lookupItem(name) || vault.lookupItem(cleanBaseName)) : null;
    const cat = normalizeCategory(rawItem.category || comp?.type || '', cleanBaseName);
    const rarity = normalizeRarity(rawItem.rarity || comp?.rarity || (magicBonus === 1 ? '非普通' : magicBonus === 2 ? '珍稀' : magicBonus >= 3 ? '极珍稀' : '普通'));
    const basePriceCp = rawItem.priceCp != null
      ? rawItem.priceCp
      : parsePriceToCp(comp?.meta?.price || (DEFAULT_WEAPON_PRICES_GP[cleanBaseName] ? DEFAULT_WEAPON_PRICES_GP[cleanBaseName] + 'gp' : (ARMOR_PRESETS[cleanBaseName]?.priceGp ? ARMOR_PRESETS[cleanBaseName].priceGp + 'gp' : '10gp')));
    const finalPriceCp = Math.max(0, Math.round(basePriceCp * (Number(discount) > 0 ? Number(discount) : 1)));

    const iconCat = cat === '武器' ? 'weapon' : (cat === '护甲' ? 'armor' : (cat === '消耗品' ? 'consumable' : 'magic'));
    const iconHtml = vault?.getIconHtml
      ? vault.getIconHtml(comp?.en || cleanBaseName, iconCat, 34)
      : '<span style="display:inline-flex;width:34px;height:34px;align-items:center;justify-content:center;border-radius:7px;background:rgba(255,255,255,.06);font-size:16px;">' + (cat === '武器' ? '⚔️' : cat === '护甲' ? '🛡️' : cat === '消耗品' ? '🧪' : '✨') + '</span>';

    const wpPreset = WEAPON_PRESETS[cleanBaseName];
    const arPreset = ARMOR_PRESETS[cleanBaseName];
    let statHint = '';
    if (wpPreset) statHint = wpPreset.dmg + (magicBonus ? '+' + magicBonus : '') + ' ' + wpPreset.type;
    else if (arPreset) statHint = arPreset.armorType + ' · AC ' + (arPreset.armorType === '盾牌' ? ('+' + (2 + magicBonus)) : (arPreset.ac + magicBonus));

    const desc = [rawItem.desc, comp?.desc].filter(Boolean).join('\n');
    const tags = Array.isArray(comp?.meta?.tags) ? [...comp.meta.tags] : [];

    return {
      id: 'item_' + idx + '_' + name,
      name,
      cleanBaseName,
      en: comp?.en || '',
      isOfficial: Boolean(comp || wpPreset || arPreset),
      category: cat,
      rarity,
      magicBonus,
      basePriceCp,
      finalPriceCp,
      maxStock: rawItem.stock, // null = unlimited
      desc: desc || '商铺在售货品。',
      shortDesc: rawItem.desc || statHint || (comp?.desc ? String(comp.desc).slice(0, 56) : ''),
      statHint,
      iconHtml,
      wpPreset,
      arPreset,
      tags,
      attune: Boolean(comp?.meta?.attune),
    };
  }

  function parseShopMarkup(attrStr = '', bodyStr = '') {
    const attrs = {};
    const attrRe = /([a-zA-Z_\u4e00-\u9fff]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
    let m;
    while ((m = attrRe.exec(String(attrStr || '')))) {
      attrs[m[1].toLowerCase()] = (m[2] ?? m[3] ?? m[4] ?? '').trim();
    }

    let shopName = attrs.name || attrs.title || attrs['店名'] || '冒险者行商铺';
    let keeper = attrs.keeper || attrs.npc || attrs.owner || attrs['店主'] || '';
    let rate = attrs.discount ?? attrs['折扣'];

    let buyback = Number(attrs.buyback ?? attrs['收购'] ?? attrs['回收'] ?? 0.5);
    if (!Number.isFinite(buyback) || buyback <= 0 || buyback > 1) buyback = 0.5;
    let note = attrs.note || attrs.desc || attrs['简介'] || '';

    const rawItems = [];
    const lines = String(bodyStr || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    for (const line of lines) {
      if (/^(?:\x60{3}|<\/?shop)/i.test(line)) continue;
      // Header metadata fallback lines
      const metaM = line.match(/^(店名|店铺|店主|掌柜|折扣|简介|说明)\s*[:：]\s*(.+)$/);
      if (metaM && !line.includes('|')) {
        const k = metaM[1], v = metaM[2].trim();
        if (k === '店名' || k === '店铺') shopName = v;
        else if (k === '店主' || k === '掌柜') keeper = v;
        else if (k === '折扣') rate ??= v;
        else if (k === '简介' || k === '说明') note = v;
        continue;
      }
      const cleaned = line.replace(/^[-*•\d.、]+\s*/, '').trim();
      const parts = cleaned.split(/[|｜]/).map((s) => s.trim()).filter(Boolean);
      if (parts.length < 2) continue;
      const itemName = parts[0];
      let category = '';
      let priceCp = null;
      let stock = null;
      let rarity = '';
      const descParts = [];

      for (let i = 1; i < parts.length; i++) {
        const p = parts[i];
        const stockM = p.match(/^(?:库存|数量|stock|qty)\s*[:：]?\s*(\d+|无限|∞|不限)$/i) || p.match(/^[x×](\d+)$/i);
        if (stockM && stock === null) {
          stock = /^(无限|∞|不限)$/.test(stockM[1]) ? null : Math.max(0, Number(stockM[1]));
          continue;
        }
        if (priceCp === null && (/^(免费|0)$/.test(p) || /(\d+(?:\.\d+)?)\s*(pp|gp|ep|sp|cp|铂|白金|金币|金|琥珀|银币|银|铜币|铜)/i.test(p))) {
          priceCp = parsePriceToCp(p);
          continue;
        }
        if (!category && /^(武器|护甲|盾牌|药水|卷轴|消耗品|奇物|魔法物品|杂物|工具|装备|weapon|armor|shield|potion|scroll|consumable|wondrous|misc|gear)$/i.test(p)) {
          category = p;
          continue;
        }
        if (!rarity && /^(普通|非普通|罕见|珍稀|稀有|极珍稀|传说|神器|common|uncommon|rare|very\s*rare|legendary|artifact)$/i.test(p)) {
          rarity = p;
          continue;
        }
        descParts.push(p);
      }

      rawItems.push({
        name: itemName,
        category,
        priceCp,
        stock,
        rarity,
        desc: descParts.join(' · '),
      });
    }

    // 0.85, 85, 85% and 8.5折 all mean that the buyer pays 85% of the price.
    let discount = Number(String(rate ?? 1).replace(/[折%％]$/, ''));
    if (!Number.isFinite(discount) || discount <= 0) discount = 1;
    else if (/[％%]$/.test(rate) || (discount > 10 && discount <= 100)) discount /= 100;
    else if (/折$/.test(rate) || (discount > 2 && discount <= 10)) discount /= 10;
    const shopId = 'shop_' + shopName.replace(/\s+/g, '_') + '_' + rawItems.length;
    const items = rawItems.map((it, idx) => enrichShopItem(it, idx, discount));
    return { shopId, shopName, keeper, discount, buyback, note, items };
  }

  // Read & Write SillyTavern stat_data across message & chat scopes
  async function loadStatDataBundle() {
    const getVars = host.TavernHelper?.getVariables || globalThis.TavernHelper?.getVariables;
    const ctx = host.SillyTavern?.getContext?.();
    const pickSd = (v) => {
      const s = v?.stat_data;
      if (s && typeof s === 'object' && s.角色列表 && Object.keys(s.角色列表).some((k) => k !== '$meta')) return s;
      return null;
    };
    let sd = null;
    let msgVars = null;
    let chatVars = null;
    if (typeof getVars === 'function') {
      try { msgVars = await getVars({ type: 'message', message_id: -1 }); sd = pickSd(msgVars); } catch {}
    }
    if (!sd && Array.isArray(ctx?.chat)) {
      for (let i = ctx.chat.length - 1; i >= 0; i--) {
        const m = ctx.chat[i];
        const sw = Number.isInteger(m?.swipe_id) ? m.swipe_id : 0;
        const mv = Array.isArray(m?.variables) ? m.variables[sw] : m?.variables;
        const candidate = pickSd(mv);
        if (candidate) {
          sd = candidate;
          break;
        }
      }
    }
    if (typeof getVars === 'function') {
      try { chatVars = await getVars({ type: 'chat' }); if (!sd) sd = pickSd(chatVars); } catch {}
    }
    if (!sd) {
      sd = msgVars?.stat_data || chatVars?.stat_data || ctx?.chatMetadata?.variables?.stat_data || {};
    }
    const roster = sd?.角色列表 || {};
    const activeId = sd?.当前角色ID || Object.keys(roster).find((k) => k !== '$meta') || '';
    const shopState = (sd?.dnd_shop_state && typeof sd.dnd_shop_state === 'object') ? sd.dnd_shop_state : {};
    return { sd, roster, activeId, shopState };
  }

  function currentChatId() {
    const ctx = host.SillyTavern?.getContext?.();
    return ctx?.getCurrentChatId?.() ?? ctx?.chatId ?? ctx?.chat;
  }

  async function writeStatDataMutator(mutatorFn, chatId = currentChatId()) {
    const checkChat = () => {
      if (currentChatId() !== chatId) throw new Error('聊天已经切换，请重新打开本聊天的商店');
    };
    checkChat();
    const getVars = host.TavernHelper?.getVariables || globalThis.TavernHelper?.getVariables;
    const replaceVars = host.TavernHelper?.replaceVariables || globalThis.TavernHelper?.replaceVariables;
    if (typeof getVars !== 'function' || typeof replaceVars !== 'function') {
      throw new Error('未检测到酒馆助手 getVariables / replaceVariables 接口');
    }
    const base = await loadStatDataBundle();
    const masterSd = JSON.parse(JSON.stringify(base.sd || {}));
    masterSd.角色列表 = (masterSd.角色列表 && typeof masterSd.角色列表 === 'object') ? masterSd.角色列表 : {};
    masterSd.dnd_shop_state = (masterSd.dnd_shop_state && typeof masterSd.dnd_shop_state === 'object') ? masterSd.dnd_shop_state : {};

    // Run mutator ONCE on authoritative stat_data snapshot
    const result = mutatorFn(masterSd);

    const chat = host.SillyTavern?.getContext?.()?.chat;
    const latest = Array.isArray(chat) && chat.length ? chat.length - 1 : -1;
    const scope = { type: 'message', message_id: latest };
    const stored = (await getVars(scope)) || {};
    checkChat();
    await replaceVars({ ...stored, stat_data: masterSd }, scope);
    const chatScope = { type: 'chat' };
    try {
      checkChat();
      const chatVars = (await getVars(chatScope)) || {};
      checkChat();
      await replaceVars({ ...chatVars, stat_data: masterSd }, chatScope);
    } catch (err) {
      host.toastr?.warning?.('交易已写入当前楼层，聊天变量副本未同步：' + (err?.message || err));
    }

    // Broadcast live sync to Status Bar & inline shop cards
    try {
      doc.querySelectorAll('iframe').forEach((ifr) => {
        try { ifr.contentWindow?.postMessage({ type: 'dnd2024-shop-reload' }, '*'); } catch {}
      });
    } catch {}
    return result;
  }

  function isItemInUse(obj) {
    return [obj.已装备, obj.isEquipped, obj.已同调, obj.isAttuned].some(x => /^(true|1|是|已同调|已装备)$/i.test(String(x)));
  }

  // Extract sellable unequipped items from a character's stat_data entry (supports both compact flat 物品 and categorized 物品.{武器,护甲,奇物,杂物})
  function listCharacterSellableItems(charObj, buyback = 0.5, shopItems = []) {
    const rawItems = charObj?.物品;
    if (!rawItems || typeof rawItems !== 'object') return [];
    const isCategorized = ['武器', '护甲', '奇物', '杂物'].some((k) => rawItems[k] && typeof rawItems[k] === 'object' && !('描述' in rawItems[k]) && !('类别' in rawItems[k]));
    const vault = getVault();
    const out = [];

    const pushEntry = (bucket, key, val) => {
      const obj = (val && typeof val === 'object') ? val : { 描述: String(val || '') };
      if (isItemInUse(obj)) return; // Don't list currently equipped gear in sell list to prevent accidental sale
      const qty = Math.max(1, Number(obj.数量) || 1);
      const cleanBase = String(key).replace(/（.*?）|·+$/g, '').replace(/^\+\d+\s*/, '').trim();
      const shopMatch = shopItems.find((s) => s.name === key || s.cleanBaseName === cleanBase);
      const comp = vault?.lookupItem ? (vault.lookupItem(key) || vault.lookupItem(cleanBase)) : null;

      let baseValCp = parsePriceToCp(obj.价值);
      if (!baseValCp && shopMatch) baseValCp = shopMatch.basePriceCp;
      if (!baseValCp && comp?.meta?.price) baseValCp = parsePriceToCp(comp.meta.price);
      if (!baseValCp && DEFAULT_WEAPON_PRICES_GP[cleanBase]) baseValCp = Math.round(DEFAULT_WEAPON_PRICES_GP[cleanBase] * 100);
      if (!baseValCp && ARMOR_PRESETS[cleanBase]?.priceGp) baseValCp = Math.round(ARMOR_PRESETS[cleanBase].priceGp * 100);
      if (!baseValCp) baseValCp = 200; // Fallback 2gp estimate for unpriced loot

      const unitSellCp = Math.max(1, Math.round(baseValCp * buyback));
      const cat = bucket || obj.类别 || (obj.伤害公式 ? '武器' : obj.护甲类型 ? '护甲' : '杂物');
      const iconCat = cat === '武器' ? 'weapon' : (cat === '护甲' ? 'armor' : 'magic');
      const iconHtml = vault?.getIconHtml ? vault.getIconHtml(comp?.en || cleanBase, iconCat, 30) : '🎒';

      out.push({
        bucket: isCategorized ? bucket : null,
        key,
        name: key,
        qty,
        cat,
        unitSellCp,
        desc: String(obj.描述 || '').slice(0, 70),
        container: obj.容器 || '',
        iconHtml,
      });
    };

    if (isCategorized) {
      for (const b of ['武器', '护甲', '奇物', '杂物']) {
        for (const [k, v] of Object.entries(rawItems[b] || {})) {
          if (k !== '$meta') pushEntry(b, k, v);
        }
      }
    } else {
      for (const [k, v] of Object.entries(rawItems)) {
        if (k !== '$meta') pushEntry(null, k, v);
      }
    }
    return out;
  }

  function addBoughtItemToChar(charObj, shopItem, qty) {
    charObj.物品 = (charObj.物品 && typeof charObj.物品 === 'object') ? charObj.物品 : {};
    const rawItems = charObj.物品;
    const isCategorized = ['武器', '护甲', '奇物', '杂物'].some((k) => rawItems[k] && typeof rawItems[k] === 'object' && !('描述' in rawItems[k]) && !('类别' in rawItems[k]));

    const bucketName = shopItem.category === '武器' ? '武器' : (shopItem.category === '护甲' ? '护甲' : (shopItem.category === '奇物' ? '奇物' : '杂物'));
    const targetMap = isCategorized ? (rawItems[bucketName] = rawItems[bucketName] || {}) : rawItems;

    const valStr = formatCp(shopItem.basePriceCp).replace(/\s+/g, '');
    const buildPayload = (count) => {
      const p = {
        描述: shopItem.desc || '',
        价值: valStr,
      };
      if (!isCategorized && bucketName !== '杂物') p.类别 = bucketName;
      if (count > 1) p.数量 = count;
      if (shopItem.attune) p.需要同调 = true;
      if (shopItem.tags?.length) p.规则标签 = [...shopItem.tags];

      if (bucketName === '武器') {
        const wp = shopItem.wpPreset || { dmg: '1d6', type: '挥砍', stat: '力量' };
        p.伤害公式 = wp.dmg;
        p.伤害类型 = wp.type;
        p.映射属性 = wp.stat;
        if (shopItem.magicBonus) p.魔法加值 = shopItem.magicBonus;
      } else if (bucketName === '护甲') {
        const ar = shopItem.arPreset || { armorType: '轻甲', ac: 11, stealthDis: false, dexCap: 99 };
        p.护甲类型 = ar.armorType;
        p.基础护甲值 = ar.ac;
        if (ar.dexCap !== undefined && ar.dexCap !== 99) p.最大敏捷豁免 = ar.dexCap;
        if (ar.stealthDis) p.隐匿劣势 = true;
        if (ar.strReq) p.力量需求 = ar.strReq;
        if (shopItem.magicBonus) p.魔法加值 = shopItem.magicBonus;
      }
      return p;
    };

    // Stack consumables & misc items if same name exists; keep weapons/armor stackable by 数量 too if unequipped
    if (Object.prototype.hasOwnProperty.call(targetMap, shopItem.name)) {
      const ex = targetMap[shopItem.name];
      if (ex && typeof ex === 'object' && !isItemInUse(ex)) {
        ex.数量 = (Number(ex.数量) || 1) + qty;
        return;
      }
      if (typeof ex === 'string' && bucketName === '杂物') {
        targetMap[shopItem.name] = { 描述: ex, 数量: 1 + qty, 价值: valStr };
        return;
      }
      let uk = shopItem.name + '·2';
      let n = 2;
      while (Object.prototype.hasOwnProperty.call(targetMap, uk)) { n++; uk = shopItem.name + '·' + n; }
      targetMap[uk] = buildPayload(qty);
    } else {
      targetMap[shopItem.name] = buildPayload(qty);
    }
  }

  function removeSoldItemFromChar(charObj, sellEntry, sellQty) {
    const rawItems = charObj?.物品;
    if (!rawItems || typeof rawItems !== 'object') return 0;
    const map = sellEntry.bucket ? rawItems[sellEntry.bucket] : rawItems;
    if (!map || !Object.prototype.hasOwnProperty.call(map, sellEntry.key)) return 0;
    const cur = map[sellEntry.key];
    const curQty = (cur && typeof cur === 'object') ? Math.max(1, Number(cur.数量) || 1) : 1;
    const actual = Math.min(curQty, sellQty);
    if (actual < curQty && cur && typeof cur === 'object') {
      cur.数量 = curQty - actual;
      if (cur.数量 === 1) delete cur.数量;
    } else {
      delete map[sellEntry.key];
    }
    return actual;
  }

  function sendOrFillReceipt(text,autoSend){
   const ta=doc.getElementById('send_textarea');
   function tip(msg){
     if(host.toastr?.info){host.toastr.info(msg);return}
     const el=doc.createElement('div');el.setAttribute('role','status');
     el.style.cssText='position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:2147483647;color:#fff0cf;background:#28212a;padding:12px;border-radius:8px;pointer-events:none';
     el.textContent=msg;doc.body.append(el);setTimeout(()=>el.remove(),4200);
   }
   if(!ta||ta.disabled||ta.readOnly){
     host.prompt('聊天输入框暂不可用。可复制下方内容，关闭后保留当前面板。',text);return false;
   }
   const draft=ta.value;
   if(draft.trim()&&draft.endsWith(text)){tip('这条内容已经在输入框中，请核对后发送。');return true}
   const hasDraft=!!draft.trim();
   ta.value=hasDraft?draft+(draft.endsWith('\n')?'':'\n')+text:text;
   ta.dispatchEvent(new host.Event('input',{bubbles:true}));ta.focus();
   const send=doc.querySelector('#send_but,#mes_send');
   if(hasDraft)tip('已追加到原草稿，未自动发送。请核对后发送。');
   else if(!autoSend)tip('已填入聊天框，尚未发送。');
   else if(!send||send.disabled||send.getAttribute('aria-disabled')==='true'||!send.getClientRects().length)
     tip('发送按钮暂不可用，内容已留在聊天框。');
   else send.click();
   return true;
 }

  let modalEl = null;
  let checkoutPending = false;

  async function openShopModal(shopData, opts = {}) {
    if (checkoutPending) return;
    if (!modalEl || !modalEl.isConnected) {
      doc.getElementById('dnd-shop-modal')?.remove();
      modalEl = doc.createElement('div');
      modalEl.id = 'dnd-shop-modal';
      modalEl.innerHTML = `<style>
        #dnd-shop-modal{position:fixed;inset:0;z-index:2147482600;display:none;align-items:center;justify-content:center;padding:12px;background:rgba(7,9,14,.78);backdrop-filter:blur(5px);font:13px/1.5 'Noto Sans SC','Microsoft YaHei',sans-serif;color:#efe5d0}
        #dnd-shop-modal[data-open="true"]{display:flex!important}
        #dnd-shop-modal *{box-sizing:border-box}
        .dsm-shell{width:min(820px,calc(100vw - 16px));max-height:90dvh;display:flex;flex-direction:column;border-radius:16px;background:linear-gradient(155deg,#1b2029,#10141b);border:1px solid rgba(223,185,116,.48);box-shadow:0 26px 84px rgba(0,0,0,.88);overflow:hidden}
        .dsm-hd{padding:14px 18px;border-bottom:1px solid rgba(223,185,116,.24);background:radial-gradient(circle at top left,rgba(223,185,116,.14),transparent 60%);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}
        .dsm-title{font-size:17px;font-weight:800;color:#f7e2ad;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
        .dsm-badge{padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;border:1px solid rgba(223,185,116,.45);background:rgba(223,185,116,.16);color:#ffe7ad}
        .dsm-bar{padding:9px 18px;background:rgba(0,0,0,.26);border-bottom:1px solid rgba(255,255,255,.08);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}
        .dsm-wallet{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px}
        .dsm-coin{padding:3px 8px;border-radius:7px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);font-weight:600}
        .dsm-tabs{display:flex;gap:6px;padding:10px 18px 0;border-bottom:1px solid rgba(223,185,116,.2)}
        .dsm-tab{padding:7px 14px;border-radius:9px 9px 0 0;border:1px solid transparent;border-bottom:none;background:transparent;color:#a7b0be;font-size:13px;font-weight:700;cursor:pointer}
        .dsm-tab.active{background:rgba(223,185,116,.14);border-color:rgba(223,185,116,.34);color:#ffe6ad}
        .dsm-filters{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:10px 18px 4px}
        .dsm-pill{padding:3px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.04);color:#cfd6e2;font-size:11.5px;cursor:pointer}
        .dsm-pill.active{border-color:#eab963;background:rgba(181,130,47,.28);color:#fff4d8;font-weight:700}
        .dsm-body{flex:1 1 auto;min-height:0;overflow-y:auto;padding:10px 18px 14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:10px;align-content:start}
        .dsm-card{display:flex;flex-direction:column;gap:7px;padding:10px 12px;border-radius:11px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.1);transition:border-color .15s}
        .dsm-card:hover{border-color:rgba(223,185,116,.45)}
        .dsm-card.in-cart{border-color:#eab963;background:rgba(181,130,47,.1)}
        .dsm-row{display:flex;align-items:center;gap:9px}
        .dsm-inp,.dsm-sel{padding:5px 9px;border-radius:7px;border:1px solid rgba(255,255,255,.16);background:#0c0f15;color:#f3ede2;font-size:12.5px}
        .dsm-btn{padding:6px 11px;border-radius:8px;border:1px solid rgba(223,185,116,.38);background:rgba(223,185,116,.12);color:#ffe4a8;font-size:12px;font-weight:600;cursor:pointer;transition:.15s}
        .dsm-btn:hover:not(:disabled){background:rgba(223,185,116,.24)}
        .dsm-btn:disabled{opacity:.42;cursor:not-allowed}
        .dsm-btn-primary{background:linear-gradient(135deg,#c9943d,#8a5f1d);border-color:#f0c674;color:#fff9ec}
        .dsm-btn-close{border-color:rgba(235,110,110,.48);background:rgba(175,42,52,.24);color:#ffd8dc}
        .dsm-ft{padding:11px 18px;border-top:1px solid rgba(223,185,116,.24);background:#12161e;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}
        .dsm-receipt{margin:0 18px 10px;padding:9px 12px;border-radius:9px;background:rgba(46,125,82,.16);border:1px solid rgba(110,214,154,.38);font-size:12px;color:#d6f5e3;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}
        @media(max-width:640px){
          #dnd-shop-modal{padding:0}
          .dsm-shell{width:100vw;height:100dvh;max-height:100dvh;border-radius:0;border:0}
          .dsm-body{grid-template-columns:1fr;padding:8px 12px}
          .dsm-hd,.dsm-bar,.dsm-tabs,.dsm-filters,.dsm-ft{padding-left:12px;padding-right:12px}
        }
      </style>
      <style>
 #dnd-shop-modal .dsm-receipt{max-height:18dvh;overflow:auto;overflow-wrap:anywhere}
 #dnd-shop-modal .dsm-shell{overflow-y:auto}
 #dnd-shop-modal .dsm-body{min-height:136px}
 #dnd-shop-modal .dsm-shell>*:not(.dsm-body){flex-shrink:0}
 #dnd-shop-modal .dsm-ft{position:sticky;bottom:0;z-index:1}
 @media(max-height:560px){#dnd-shop-modal .dsm-body{overflow:visible;flex:none}#dnd-shop-modal .dsm-ft{position:static}#dnd-shop-modal .dsm-receipt{max-height:none}}
 </style><div class="dsm-shell"></div>`;
      doc.body.appendChild(modalEl);
      modalEl.addEventListener('click', (e) => { if (e.target === modalEl) closeShopModal(); });
    }

    const shopChatId = currentChatId();
    let bundle = await loadStatDataBundle();
    const charNames = Object.keys(bundle.roster).filter((k) => k !== '$meta');
    let activeChar = (opts.actor && charNames.includes(opts.actor)) ? opts.actor : (charNames.includes(bundle.activeId)?bundle.activeId:charNames[0]||'');
    let tab = opts.initialTab === 'sell' ? 'sell' : 'buy';
    let catFilter = '全部';
    let searchQ = '';
    const buyCart = new Map(); // item.id -> qty
    const sellCart = new Map(); // sellIdx -> qty
    let lastReceipt = '',scrollY=0;

    if (opts.quickBuyItemId) {
      buyCart.set(opts.quickBuyItemId, 1);
    }

    const getAutoSend = () => { try { return host.localStorage?.getItem(AUTO_SEND_KEY) !== '0'; } catch { return true; } };
    const getSoldCount = (item) => Number(bundle.shopState?.[shopData.shopId]?.sold?.[item.name] || 0);
    const getRemStock = (item) => item.maxStock == null ? null : Math.max(0, item.maxStock - getSoldCount(item));

    const render = (reset=false) => {
      const shell = modalEl.querySelector('.dsm-shell');
      const charObj = bundle.roster?.[activeChar] || {};
      const coins = charObj?.钱币 || {};
      const walletCp = walletToCp(coins);
      const sellables = listCharacterSellableItems(charObj, shopData.buyback, shopData.items);

      let buyTotalCp = 0;
      let buyCount = 0;
      for (const [id, q] of buyCart.entries()) {
        const it = shopData.items.find((x) => x.id === id);
        if (!it || q <= 0) { buyCart.delete(id); continue; }
        const rem = getRemStock(it);
        const clamped = rem == null ? q : Math.min(q, rem);
        if (clamped <= 0) { buyCart.delete(id); continue; }
        if (clamped !== q) buyCart.set(id, clamped);
        buyTotalCp += it.finalPriceCp * clamped;
        buyCount += clamped;
      }

      let sellTotalCp = 0;
      let sellCount = 0;
      for (const [sIdx, q] of sellCart.entries()) {
        const sIt = sellables[sIdx];
        if (!sIt || q <= 0) { sellCart.delete(sIdx); continue; }
        const clamped = Math.min(q, sIt.qty);
        sellCart.set(sIdx, clamped);
        sellTotalCp += sIt.unitSellCp * clamped;
        sellCount += clamped;
      }

      const netDeltaCp = sellTotalCp - buyTotalCp; // negative = pay money
      const canAfford = walletCp + netDeltaCp >= 0;
      const discPct = Math.round(shopData.discount * 100);
      const discLabel = discPct === 100 ? '原价' : (discPct < 100 ? ('优惠 '+(100-discPct)+'%') : ('溢价 '+(discPct-100)+'%'));

      const filteredBuy = shopData.items.filter((it) => {
        if (catFilter !== '全部' && it.category !== catFilter) return false;
        if (searchQ && !((it.name + ' ' + it.en + ' ' + it.desc).toLowerCase().includes(searchQ.trim().toLowerCase()))) return false;
        return true;
      });
      const filteredSell = sellables.filter((it) => !searchQ || (it.name + ' ' + it.desc).toLowerCase().includes(searchQ.trim().toLowerCase()));

      scrollY=reset?0:(shell.querySelector('.dsm-body')?.scrollTop||0);
      const hint=!activeChar?'未读取到角色。请先创建角色或载入存档。':!buyCount&&!sellCount?(tab==='sell'?'点 ＋ 选择要出售的物品。':'点 ＋ 加入清单，直购会立即结算一件。'):canAfford?'结算后余额 '+formatCp(walletCp+netDeltaCp):'可减少待购数量，或出售物品抵扣。';
      shell.innerHTML = `
        <div class="dsm-hd">
          <div>
            <div class="dsm-title">
              <span>🏪 ${esc(shopData.shopName)}</span>
              ${shopData.keeper ? `<span class="dsm-badge">👤 店主：${esc(shopData.keeper)}</span>` : ''}
              <span class="dsm-badge">🏷️ 售价：${discLabel} · 回收：${Math.round(shopData.buyback * 100)}%</span>
            </div>
            ${shopData.note ? `<div style="font-size:12px;color:#b8c0cf;margin-top:3px;">${esc(shopData.note)}</div>` : ''}
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            ${host.__dndBg3Check ? '<button type="button" class="dsm-btn" data-dsm-haggle title="向店主发起游说检定争取折扣">🎲 讨价还价</button>' : ''}
            <button type="button" class="dsm-btn dsm-btn-close" data-dsm-close>✕ 打烊离开</button>
          </div>
        </div>

        <div class="dsm-bar">
          <div style="display:flex;align-items:center;gap:6px;">
            <span style="font-size:12px;color:#dfb974;font-weight:700;">交易角色：</span>
            ${charNames.length
              ? `<select class="dsm-sel" data-dsm-char>${charNames.map((n) => `<option value="${esc(n)}" ${n === activeChar ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`
              : '<span style="color:#f08c8c;font-size:12px;">未检测到角色卡数据</span>'}
          </div>
          <div class="dsm-wallet">
            <span style="color:#a7b0be;">当前钱包：</span>
            ${Number(coins.白金) ? `<span class="dsm-coin" style="color:#e5e7eb;">💎 ${coins.白金} pp</span>` : ''}
            <span class="dsm-coin" style="color:#ffd666;">🪙 ${Number(coins.金币) || 0} gp</span>
            ${Number(coins.琥珀) ? `<span class="dsm-coin" style="color:#93c5fd;">🔷 ${coins.琥珀} ep</span>` : ''}
            <span class="dsm-coin" style="color:#d1d5db;">🥈 ${Number(coins.银币) || 0} sp</span>
            <span class="dsm-coin" style="color:#f0a875;">🥉 ${Number(coins.铜币) || 0} cp</span>
            <span style="color:#9fd8b5;font-size:11.5px;">（折合 ${(walletCp / 100).toFixed(2).replace(/\.00$/, '')} gp）</span>
          </div>
        </div>

        <div class="dsm-tabs">
          <button type="button" class="dsm-tab ${tab === 'buy' ? 'active' : ''}" data-dsm-tab="buy">🛒 购买商品 (${shopData.items.length})</button>
          <button type="button" class="dsm-tab ${tab === 'sell' ? 'active' : ''}" data-dsm-tab="sell">💰 出售背包物品 (${sellables.length})</button>
        </div>

        <div class="dsm-filters">
          ${tab === 'buy'
            ? ['全部', '武器', '护甲', '消耗品', '奇物', '杂物'].map((c) => `<button type="button" class="dsm-pill ${catFilter === c ? 'active' : ''}" data-dsm-cat="${c}">${c}</button>`).join('')
            : '<span style="font-size:11.5px;color:#9da5b4;">已装备或已同调的物品不显示，请先卸下并解除同调。</span>'}
          <input type="text" class="dsm-inp" data-dsm-search value="${esc(searchQ)}" placeholder="搜索物品..." style="margin-left:auto;width:170px;" />
        </div>

        <div class="dsm-body">
          ${tab === 'buy'
            ? (filteredBuy.length ? filteredBuy.map((it) => {
                const rem = getRemStock(it);
                const soldOut = rem !== null && rem <= 0;
                const inCart = buyCart.get(it.id) || 0;
                const rCol = rarityColor(it.rarity);
                return `
                  <div class="dsm-card ${inCart > 0 ? 'in-cart' : ''}" style="${soldOut ? 'opacity:.5;' : ''}">
                    <div class="dsm-row">
                      <div style="flex:0 0 auto;">${it.iconHtml}</div>
                      <div style="flex:1;min-width:0;">
                        <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                          <strong style="color:${rCol};font-size:13.5px;">${esc(it.name)}</strong>
                          <span style="font-size:10.5px;padding:0 5px;border-radius:4px;border:1px solid ${rCol}55;color:${rCol};">${it.rarity}</span>
                          ${!it.isOfficial ? '<span style="font-size:10px;padding:0 5px;border-radius:4px;background:rgba(168,85,247,.2);color:#e9d5ff;">原创</span>' : ''}
                        </div>
                        <div style="font-size:11.5px;color:#9da5b4;">
                          ${esc(it.category)}${it.statHint ? ' · ' + esc(it.statHint) : ''} · ${rem === null ? '库存充足' : (soldOut ? '<span style="color:#f87171;">已售罄</span>' : '库存 ' + rem)}
                        </div>
                      </div>
                      <div style="text-align:right;flex:0 0 auto;">
                        <div style="font-weight:800;color:#ffd666;font-size:13.5px;">${formatCp(it.finalPriceCp)}</div>
                        ${it.finalPriceCp !== it.basePriceCp ? `<div style="font-size:10.5px;color:#8f96a3;text-decoration:line-through;">${formatCp(it.basePriceCp)}</div>` : ''}
                      </div>
                    </div>
                    <div style="font-size:11.5px;color:#d6cfc2;line-height:1.45;max-height:52px;overflow-y:auto;">${esc(it.desc)}</div>
                    <div class="dsm-row" style="justify-content:flex-end;margin-top:auto;">
                      ${soldOut
                        ? '<span style="font-size:11.5px;color:#f87171;">已售罄</span>'
                        : `
                          <button type="button" class="dsm-btn" data-buy-sub="${esc(it.id)}" ${inCart <= 0 ? 'disabled' : ''} style="padding:3px 8px;">−</button>
                          <span style="min-width:24px;text-align:center;font-weight:700;color:${inCart > 0 ? '#ffe6ad' : '#8f96a3'};">${inCart}</span>
                          <button type="button" class="dsm-btn" data-buy-add="${esc(it.id)}" ${rem !== null && inCart >= rem ? 'disabled' : ''} style="padding:3px 8px;">＋</button>
                          <button type="button" class="dsm-btn dsm-btn-primary" data-buy-now="${esc(it.id)}" ${!activeChar || walletCp < it.finalPriceCp ? 'disabled title="余额不足"' : ''} style="padding:4px 9px;">${!activeChar?'无角色':walletCp<it.finalPriceCp?'差 '+formatCp(it.finalPriceCp-walletCp):'直购 1 件'}</button>
                        `}
                    </div>
                  </div>`;
              }).join('') : '<div style="grid-column:1/-1;text-align:center;padding:24px;color:#8f96a3;">没有匹配的商品 <button class="dsm-btn" data-reset-filter>清除筛选</button></div>')
            : (filteredSell.length ? filteredSell.map((sIt, idx) => {
                const realIdx = sellables.indexOf(sIt);
                const inSell = sellCart.get(realIdx) || 0;
                return `
                  <div class="dsm-card ${inSell > 0 ? 'in-cart' : ''}">
                    <div class="dsm-row">
                      <div style="flex:0 0 auto;">${sIt.iconHtml}</div>
                      <div style="flex:1;min-width:0;">
                        <div style="font-weight:700;color:#efe5d0;">${esc(sIt.name)} ${sIt.qty > 1 ? `<span style="color:#9fd8b5;">×${sIt.qty}</span>` : ''}</div>
                        <div style="font-size:11.5px;color:#9da5b4;">${esc(sIt.cat)}${sIt.container ? ' · 📦' + esc(sIt.container) : ''}</div>
                      </div>
                      <div style="text-align:right;">
                        <div style="font-weight:800;color:#86efac;">+${formatCp(sIt.unitSellCp)}</div>
                        <div style="font-size:10.5px;color:#8f96a3;">单件回收价</div>
                      </div>
                    </div>
                    ${sIt.desc ? `<div style="font-size:11.5px;color:#cfc7b4;">${esc(sIt.desc)}</div>` : ''}
                    <div class="dsm-row" style="justify-content:flex-end;margin-top:auto;">
                      <button type="button" class="dsm-btn" data-sell-sub="${realIdx}" ${inSell <= 0 ? 'disabled' : ''} style="padding:3px 8px;">−</button>
                      <span style="min-width:24px;text-align:center;font-weight:700;color:${inSell > 0 ? '#86efac' : '#8f96a3'};">${inSell}</span>
                      <button type="button" class="dsm-btn" data-sell-add="${realIdx}" ${inSell >= sIt.qty ? 'disabled' : ''} style="padding:3px 8px;">＋</button>
                    </div>
                  </div>`;
              }).join('') : '<div style="grid-column:1/-1;text-align:center;padding:24px;color:#8f96a3;">当前角色没有可出售的未装备物品</div>')}
        </div>

        ${lastReceipt ? `
          <div class="dsm-receipt">
            <span>✅ ${esc(lastReceipt)}</span>
            <div style="display:flex;gap:6px;align-items:center;">
              <button type="button" class="dsm-btn" data-dsm-send-mode style="padding:3px 8px;font-size:11px;">${getAutoSend() ? '📤 直接发送' : '✏️ 仅填输入框'}</button>
              <button type="button" class="dsm-btn dsm-btn-primary" data-dsm-send-receipt style="padding:4px 10px;">📩 发送交易回执给 DM</button>
            </div>
          </div>
        ` : ''}

        <div data-shop-feedback role="status" style="padding:7px 16px;color:#e7cf9c;font-size:13px;line-height:1.5;overflow-wrap:anywhere">${hint}</div><div class="dsm-ft">
          <div style="font-size:12.5px;">
            <span>待购：<b>${buyCount}</b> 件（-${formatCp(buyTotalCp)}）</span>
            <span style="margin:0 6px;color:#555;">|</span>
            <span>待售：<b>${sellCount}</b> 件（+${formatCp(sellTotalCp)}）</span>
            <span style="margin:0 6px;color:#555;">|</span>
            <span style="font-weight:700;color:${!canAfford ? '#f87171' : (netDeltaCp >= 0 ? '#86efac' : '#ffd666')};">
              ${!canAfford ? ('余额不足（还差 ' + formatCp(-(walletCp + netDeltaCp)) + '）') : (netDeltaCp >= 0 ? ('净收入 +' + formatCp(netDeltaCp)) : ('需支付 ' + formatCp(-netDeltaCp)))}
            </span>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="dsm-btn" data-dsm-clear ${!buyCount && !sellCount ? 'disabled' : ''}>清空选择</button>
            <button type="button" class="dsm-btn dsm-btn-primary" data-dsm-checkout ${(!buyCount && !sellCount) || !canAfford || !activeChar ? 'disabled' : ''}>${!activeChar?'未载入角色':!buyCount&&!sellCount?'请先选择物品':!canAfford?'余额不足':'确认结算'}</button>
          </div>
        </div>
      `;

      shell.querySelector('.dsm-body').scrollTop = scrollY;
      const note = shell.querySelector('[data-shop-feedback]');
      shell.querySelector('[data-dsm-close]')?.addEventListener('click', closeShopModal);
      shell.querySelector('[data-dsm-haggle]')?.addEventListener('click', () => {
        closeShopModal();
        host.__dndBg3Check?.open?.({
          actor: activeChar || '主角',
          skill: '游说',
          dc: 14,
          adv: '普通',
          desc: '在「' + shopData.shopName + '」与' + (shopData.keeper || '店主') + '讨价还价，争取更优惠的折扣',
        });
      });
      shell.querySelector('[data-dsm-char]')?.addEventListener('change', (ev) => {
        if((sellCart.size||buyCart.size)&&!host.confirm('切换角色会清空待购和待售清单，继续吗？')){ev.target.value=activeChar;return}
        activeChar=ev.target.value;buyCart.clear();lastReceipt='';
        sellCart.clear();
        render();
      });
      shell.querySelectorAll('[data-dsm-tab]').forEach((b) => {
        b.addEventListener('click', () => { tab = b.dataset.dsmTab;searchQ='';render(true); });
      });
      shell.querySelectorAll('[data-dsm-cat]').forEach((b) => {
        b.addEventListener('click', () => { catFilter = b.dataset.dsmCat; render(true); });
      });
      const search = shell.querySelector('[data-dsm-search]');
      const update = () => {
        const pos = search.selectionStart;
        searchQ = search.value;
        render(true);
        const next = shell.querySelector('[data-dsm-search]');
        next.focus({ preventScroll: true });
        next.setSelectionRange(pos, pos);
      };
      search.addEventListener('input', e => { if (!e.isComposing) update(); });
      search.addEventListener('compositionend', () => { if (search.isConnected) update(); });
      search.addEventListener('keydown', e => {
        if (e.key === 'Escape' && search.value) { e.stopPropagation(); search.value = ''; update(); }
      });
      shell.querySelector('[data-reset-filter]')?.addEventListener('click', () => { searchQ = ''; catFilter = '全部'; render(true); });
      shell.querySelectorAll('[data-buy-add]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = b.dataset.buyAdd;
          buyCart.set(id, (buyCart.get(id) || 0) + 1);
          render();
        });
      });
      shell.querySelectorAll('[data-buy-sub]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = b.dataset.buySub;
          const next = (buyCart.get(id) || 0) - 1;
          if (next <= 0) buyCart.delete(id); else buyCart.set(id, next);
          render();
        });
      });
      shell.querySelectorAll('[data-sell-add]').forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.dataset.sellAdd);
          sellCart.set(idx, (sellCart.get(idx) || 0) + 1);
          render();
        });
      });
      shell.querySelectorAll('[data-sell-sub]').forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.dataset.sellSub);
          const next = (sellCart.get(idx) || 0) - 1;
          if (next <= 0) sellCart.delete(idx); else sellCart.set(idx, next);
          render();
        });
      });

      const executeCheckout = async (singleBuyId = null) => {
        const bEntries = singleBuyId ? [[singleBuyId, 1]] : [...buyCart.entries()];
        const sEntries = singleBuyId ? [] : [...sellCart.entries()];
        if (!bEntries.length && !sEntries.length) return;

        if (checkoutPending) return;
        if (singleBuyId && sellCart.size) {
          note.textContent = '已有待售物品，请先结算或清空，避免直购改变背包顺序。';
          return;
        }
        if (singleBuyId && buyCart.has(singleBuyId)) {
          note.textContent = '这件商品已加入清单，请用下方确认结算，避免重复购买。';
          return;
        }
        checkoutPending = true;
        shell.inert = true;
        shell.setAttribute('aria-busy', 'true');
        note.textContent = '正在结算，请稍候…';
        let committed = false;
        try {
          const boughtLabels = [];
          const soldLabels = [];
          let spentCp = 0;
          let earnedCp = 0;

          await writeStatDataMutator((sd) => {
            const ch = sd.角色列表?.[activeChar];
            if (!ch) throw new Error('未找到角色档案：' + activeChar);
            const curSellables = listCharacterSellableItems(ch, shopData.buyback, shopData.items);
            sd.dnd_shop_state[shopData.shopId] = sd.dnd_shop_state[shopData.shopId] || { sold: {} };
            const soldMap = sd.dnd_shop_state[shopData.shopId].sold;

            let localBuyCp = 0;
            let localSellCp = 0;
            const validBuys = [];
            for (const [id, q] of bEntries) {
              const it = shopData.items.find((x) => x.id === id);
              if (!it || q <= 0) continue;
              const already = Number(soldMap[it.name] || 0);
              const rem = it.maxStock == null ? q : Math.max(0, it.maxStock - already);
              const take = Math.min(q, rem);
              if (take !== q) throw new Error(it.name + ' 库存已变化，请重新选择数量。');
              localBuyCp += it.finalPriceCp * take;
              validBuys.push({ it, take });
            }

            // Sort sells descending by index/key safely
            const validSells = [];
            for (const [sIdx, q] of sEntries) {
              const selected = sellables[sIdx];
              const sIt = selected && curSellables.find((entry) => entry.bucket === selected.bucket && entry.key === selected.key);
              if (!sIt || sIt.unitSellCp !== selected.unitSellCp || q > sIt.qty || q <= 0) {
                throw new Error('背包已变化，请重新选择待售物品。');
              }
              const take = Math.min(q, sIt.qty);
              localSellCp += sIt.unitSellCp * take;
              validSells.push({ sIt, take });
            }

            const nextWallet = applyDeltaCpToWallet(ch.钱币 || {}, localSellCp - localBuyCp);
            if (!nextWallet) throw new Error('角色钱包余额不足');
            ch.钱币 = nextWallet;

            for (const { sIt, take } of validSells) {
              const removed = removeSoldItemFromChar(ch, sIt, take);
              if (removed !== take) throw new Error('出售数量有变化，请重新选择。');
              soldLabels.push(sIt.name + (removed > 1 ? '×' + removed : ''));
            }
            for (const { it, take } of validBuys) {
              addBoughtItemToChar(ch, it, take);
              if (it.maxStock != null) soldMap[it.name] = Number(soldMap[it.name] || 0) + take;
              boughtLabels.push(it.name + (take > 1 ? '×' + take : ''));
            }
            spentCp = localBuyCp;
            earnedCp = localSellCp;
          }, shopChatId);
          committed = true;
          if (currentChatId() !== shopChatId) throw new Error('聊天已切换');

          if (!singleBuyId) {
            buyCart.clear();
            sellCart.clear();
          }
          bundle = await loadStatDataBundle();
          const parts = [];
          if (boughtLabels.length) parts.push('购入 ' + boughtLabels.join('、') + '（-' + formatCp(spentCp) + '）');
          if (soldLabels.length) parts.push('出售 ' + soldLabels.join('、') + '（+' + formatCp(earnedCp) + '）');
          lastReceipt = '【商店交易已结算】' + activeChar + ' 在「' + shopData.shopName + '」' + parts.join('，') + '，已更新钱包和背包。';
          render();
        } catch (err) {
          if (committed) {
            note.textContent = '交易已写入，刷新失败。请关闭商店重新核对，勿重复结算。';
            shell.querySelectorAll('[data-buy-now],[data-dsm-checkout]').forEach(b => b.disabled = true);
            return;
          }
          const message = String(err.message || err);
          if (/变化/.test(message)) {
            sellCart.clear();
            bundle = await loadStatDataBundle();
            render();
          }
          shell.querySelector('[data-shop-feedback]').textContent = '未结算 · ' + message;
        } finally {
          shell.inert = false;
          shell.removeAttribute('aria-busy');
          checkoutPending = false;
        }
      };

      shell.querySelectorAll('[data-buy-now]').forEach((b) => {
        b.addEventListener('click', () => {
          executeCheckout(b.dataset.buyNow).catch((err) => alert('购买失败：' + (err?.message || err)));
        });
      });
      shell.querySelector('[data-dsm-clear]')?.addEventListener('click', () => {
        buyCart.clear();
        sellCart.clear();
        render();
      });
      shell.querySelector('[data-dsm-checkout]')?.addEventListener('click', () => {
        executeCheckout(null).catch((err) => alert('结算失败：' + (err?.message || err)));
      });
      shell.querySelector('[data-dsm-send-mode]')?.addEventListener('click', () => {
        const next = !getAutoSend();
        try { host.localStorage?.setItem(AUTO_SEND_KEY, next ? '1' : '0'); } catch {}
        render();
      });
      shell.querySelector('[data-dsm-send-receipt]')?.addEventListener('click', () => {
        if (!lastReceipt || currentChatId() !== shopChatId) return;
        const auto = getAutoSend();
        if(sendOrFillReceipt(lastReceipt,auto))closeShopModal();
      });
    };

    render();
    modalEl.setAttribute('data-open', 'true');
    modalEl.style.display = 'flex';
  }

  function closeShopModal() {
    if (!modalEl || checkoutPending) return;
    modalEl.removeAttribute('data-open');
    modalEl.style.display = 'none';
  }

  host.__dndShop = {
    parseShopMarkup,
    parsePriceToCp,
    formatCp,
    walletToCp,
    applyDeltaCpToWallet,
    listCharacterSellableItems,
    addBoughtItemToChar,
    removeSoldItemFromChar,
    openShopModal,
    closeShopModal,
    loadStatDataBundle,
    writeStatDataMutator,
    rarityColor,
  };
  globalThis.__dndShop = host.__dndShop;
})();
