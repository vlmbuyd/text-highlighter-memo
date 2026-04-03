(function () {
  'use strict';

  const COLORS = {
    yellow: '#FFE066',
    green:  '#A8E6A3',
    blue:   '#A3C8F5',
    red:    '#F5A3A3',
  };

  let toolbar = null;
  let memoBox = null;
  let savedRange = null;
  let tooltip = null;

  // ── 툴바 생성 ──────────────────────────────────────────────
  function createToolbar(x, y) {
    removeToolbar();

    toolbar = document.createElement('div');
    toolbar.className = 'hl-toolbar';
    toolbar.style.left = x + 'px';
    toolbar.style.top  = y + 'px';

    Object.keys(COLORS).forEach(function (color) {
      const btn = document.createElement('button');
      btn.className = 'hl-color-btn';
      btn.dataset.color = color;
      btn.style.background = COLORS[color];
      btn.title = color;
      btn.addEventListener('mousedown', function (e) {
        e.preventDefault();
        openMemoBox(color);
      });
      toolbar.appendChild(btn);
    });

    document.body.appendChild(toolbar);
  }

  function removeToolbar() {
    if (toolbar) { toolbar.remove(); toolbar = null; }
  }

  // ── 메모 입력창 ────────────────────────────────────────────
  function openMemoBox(color) {
    removeToolbar();
    if (memoBox) { memoBox.remove(); }

    const rect = savedRange.getBoundingClientRect();
    const x = rect.left + window.scrollX;
    const y = rect.bottom + window.scrollY + 6;

    memoBox = document.createElement('div');
    memoBox.className = 'hl-memo-box';
    memoBox.style.left = x + 'px';
    memoBox.style.top  = y + 'px';

    const textarea = document.createElement('textarea');
    textarea.placeholder = '메모 입력 (선택사항)';
    textarea.rows = 3;

    const btnRow = document.createElement('div');
    btnRow.className = 'hl-memo-btn-row';

    const saveBtn = document.createElement('button');
    saveBtn.textContent = '저장';
    saveBtn.className = 'hl-btn-save';
    saveBtn.addEventListener('click', function () {
      applyHighlight(color, textarea.value.trim());
      memoBox.remove();
      memoBox = null;
    });

    const cancelBtn = document.createElement('button');
    cancelBtn.textContent = '취소';
    cancelBtn.className = 'hl-btn-cancel';
    cancelBtn.addEventListener('click', function () {
      memoBox.remove();
      memoBox = null;
      savedRange = null;
    });

    btnRow.appendChild(saveBtn);
    btnRow.appendChild(cancelBtn);
    memoBox.appendChild(textarea);
    memoBox.appendChild(btnRow);
    document.body.appendChild(memoBox);
    textarea.focus();
  }

  // ── 하이라이트 적용 ────────────────────────────────────────
  function applyHighlight(color, memo) {
    if (!savedRange) return;

    const id = 'hl-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
    const text = savedRange.toString();

    try {
      const mark = document.createElement('mark');
      mark.dataset.hlId    = id;
      mark.dataset.hlColor = color;
      mark.dataset.hlMemo  = memo;
      mark.style.background = COLORS[color];
      mark.style.cursor = 'pointer';

      savedRange.surroundContents(mark);

      mark.addEventListener('click', function (e) {
        e.stopPropagation();
        showTooltip(mark);
      });
    } catch (e) {
      // surroundContents 실패 시 (복잡한 DOM 범위) 조용히 무시
      savedRange = null;
      return;
    }

    saveToStorage({ id, url: location.href, text, color, memo, timestamp: Date.now() });
    window.getSelection().removeAllRanges();
    savedRange = null;
  }

  // ── 툴팁 (저장된 메모 표시) ────────────────────────────────
  function showTooltip(mark) {
    removeTooltip();

    const memo = mark.dataset.hlMemo;
    const id   = mark.dataset.hlId;
    const rect = mark.getBoundingClientRect();

    tooltip = document.createElement('div');
    tooltip.className = 'hl-tooltip';
    tooltip.style.left = (rect.left + window.scrollX) + 'px';
    tooltip.style.top  = (rect.bottom + window.scrollY + 6) + 'px';

    if (memo) {
      const memoText = document.createElement('p');
      memoText.textContent = memo;
      tooltip.appendChild(memoText);
    }

    const delBtn = document.createElement('button');
    delBtn.textContent = '하이라이트 삭제';
    delBtn.className = 'hl-btn-delete';
    delBtn.addEventListener('click', function () {
      removeHighlight(mark, id);
      removeTooltip();
    });
    tooltip.appendChild(delBtn);

    document.body.appendChild(tooltip);
  }

  function removeTooltip() {
    if (tooltip) { tooltip.remove(); tooltip = null; }
  }

  function removeHighlight(mark, id) {
    const parent = mark.parentNode;
    while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
    parent.removeChild(mark);
    parent.normalize();
    deleteFromStorage(id);
  }

  // ── chrome.storage.local ───────────────────────────────────
  function saveToStorage(entry) {
    chrome.storage.local.get('highlights', function (result) {
      const list = result.highlights || [];
      list.push(entry);
      chrome.storage.local.set({ highlights: list });
    });
  }

  function deleteFromStorage(id) {
    chrome.storage.local.get('highlights', function (result) {
      const list = (result.highlights || []).filter(function (h) { return h.id !== id; });
      chrome.storage.local.set({ highlights: list });
    });
  }

  // ── 페이지 재방문 시 복원 ──────────────────────────────────
  function restoreHighlights() {
    chrome.storage.local.get('highlights', function (result) {
      const list = (result.highlights || []).filter(function (h) {
        return h.url === location.href;
      });
      list.forEach(function (h) { restoreSingle(h); });
    });
  }

  function restoreSingle(entry) {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const idx = node.textContent.indexOf(entry.text);
      if (idx === -1) continue;

      // 이미 복원된 항목 스킵
      if (node.parentElement && node.parentElement.dataset.hlId === entry.id) continue;

      const range = document.createRange();
      range.setStart(node, idx);
      range.setEnd(node, idx + entry.text.length);

      try {
        const mark = document.createElement('mark');
        mark.dataset.hlId    = entry.id;
        mark.dataset.hlColor = entry.color;
        mark.dataset.hlMemo  = entry.memo;
        mark.style.background = COLORS[entry.color] || '#FFE066';
        mark.style.cursor = 'pointer';
        range.surroundContents(mark);

        mark.addEventListener('click', function (e) {
          e.stopPropagation();
          showTooltip(mark);
        });
      } catch (e) {
        // 복원 실패 시 조용히 무시
      }
      break;
    }
  }

  // ── 이벤트 ────────────────────────────────────────────────
  document.addEventListener('mouseup', function (e) {
    if (toolbar && toolbar.contains(e.target)) return;
    if (memoBox && memoBox.contains(e.target)) return;

    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.toString().trim()) {
      removeToolbar();
      return;
    }

    savedRange = selection.getRangeAt(0).cloneRange();
    const rect = savedRange.getBoundingClientRect();
    createToolbar(rect.left + window.scrollX, rect.top + window.scrollY - 44);
  });

  document.addEventListener('click', function (e) {
    if (tooltip && !tooltip.contains(e.target)) removeTooltip();
    if (toolbar && !toolbar.contains(e.target)) removeToolbar();
  });

  document.addEventListener('DOMContentLoaded', restoreHighlights);
  if (document.readyState !== 'loading') restoreHighlights();
})();
