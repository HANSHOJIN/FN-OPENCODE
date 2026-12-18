(async () => {
  const {prefix} = window.__FNOS_OPENCODE__
  const updateRoot = document.getElementById('fnos-updates')
  if (updateRoot) {
    const back = document.createElement('a')
    back.href = prefix + '/'
    back.textContent = '返回 OpenCode'
    updateRoot.before(back)
    document.documentElement.style.colorScheme = 'light dark'
    const {mount} = await import(prefix + '/_fnos/updates.js')
    mount(updateRoot)
    return
  }
  const {applyWindowTheme} = await import(prefix + '/_fnos/window-theme.js')
  if (!applyWindowTheme()) {
    const link = document.createElement('a')
    link.href = prefix + '/_fnos/program-updates'
    link.textContent = '程序更新'
    link.style.cssText = 'position:fixed;inset-block-start:env(safe-area-inset-top, 0px);inset-inline-end:0;z-index:100;color:CanvasText;background:Canvas;font:12px system-ui;padding:5px 8px;border-radius:0 0 0 6px'
    document.body.append(link)
  }
})().catch(error => console.error('FN-OpenCode:', error.message))
