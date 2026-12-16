// 在 Obsidian 中打开一篇笔记后，通过 CLI 的 eval 执行本文件。
(async () => {
  const file = app.workspace.getActiveFile();
  if (file?.extension !== "md") throw new Error("请先打开 Markdown 笔记");
  const leaf = app.plugins.plugins["hover-editor-zh"].spawnPopover();
  const results = [];
  try {
    await leaf.openFile(file, { active: false, state: { mode: "preview" } });
    const popover = leaf.containerEl.closest(".popover");
    await new Promise(resolve => setTimeout(resolve, 400));
    const header = popover.querySelector(".view-header");
    const preview = popover.querySelector(".markdown-preview-view");
    header.style.transition = "none";
    for (const [enabled, display] of [[true, "none"], [true, "flex"], [false, "flex"]]) {
      popover.classList.toggle("show-navbar", enabled);
      header.style.setProperty("display", display, "important");
      const gap = popover.getBoundingClientRect().bottom - preview.getBoundingClientRect().bottom;
      const visible = enabled && display === "flex";
      // 收起的标题栏可能仍有 1px 边框。
      const ok = preview.clientHeight > 0 && (header.offsetHeight > 1) === visible && Math.abs(gap) <= 1;
      results.push({ enabled, display, gap, ok });
    }
    if (results.some(result => !result.ok)) throw new Error(JSON.stringify(results));
    return results;
  } finally {
    leaf.detach();
  }
})();
