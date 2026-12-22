(async () => {
  const CDNS = [
    'https://testingcf.jsdelivr.net',
    'https://fastly.jsdelivr.net',
    'https://gcore.jsdelivr.net',
    'https://cdn.jsdelivr.net',
  ];
  const PATH = '/gh/MagicalAstrogy/MagVarUpdate/artifact/bundle.js';
  for (const cdn of CDNS) {
    try {
      await import(cdn + PATH);
      return;
    } catch (err) {
      console.warn(`[MUV] CDN 节点加载失败 (${cdn})，正在切换备用源...`, err);
    }
  }
  console.error('[MUV] 所有 CDN 节点均无法加载 MagVarUpdate bundle.js，请检查网络连接。');
  try {
    const topWin = window.top || window;
    topWin.toastr?.warning?.('离线模式可建队和战斗。联网后重载以启用正文自动变量更新。', 'D&D 2024 角色卡');
  } catch {}
})();
