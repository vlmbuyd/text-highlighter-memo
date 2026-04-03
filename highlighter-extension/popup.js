'use strict';

const COLORS = {
  yellow: '#FFE066',
  green:  '#A8E6A3',
  blue:   '#A3C8F5',
  red:    '#F5A3A3',
};

function renderList(highlights) {
  const list      = document.getElementById('highlight-list');
  const emptyState = document.getElementById('empty-state');

  list.innerHTML = '';

  if (!highlights.length) {
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');

  highlights.forEach(function (h) {
    const li = document.createElement('li');
    li.className = 'hl-item';

    const badge = document.createElement('span');
    badge.className = 'hl-badge';
    badge.style.background = COLORS[h.color] || '#FFE066';

    const body = document.createElement('div');
    body.className = 'hl-body';

    const text = document.createElement('p');
    text.className = 'hl-text';
    text.textContent = h.text.length > 80 ? h.text.slice(0, 80) + '…' : h.text;

    body.appendChild(text);

    if (h.memo) {
      const memo = document.createElement('p');
      memo.className = 'hl-memo';
      memo.textContent = h.memo;
      body.appendChild(memo);
    }

    const delBtn = document.createElement('button');
    delBtn.className = 'hl-del-btn';
    delBtn.title = '삭제';
    delBtn.textContent = '×';
    delBtn.addEventListener('click', function () {
      deleteHighlight(h.id);
    });

    li.appendChild(badge);
    li.appendChild(body);
    li.appendChild(delBtn);
    list.appendChild(li);
  });
}

function loadHighlights(url) {
  chrome.storage.local.get('highlights', function (result) {
    const all = result.highlights || [];
    const filtered = all.filter(function (h) { return h.url === url; });
    renderList(filtered);
  });
}

function deleteHighlight(id) {
  chrome.storage.local.get('highlights', function (result) {
    const list = (result.highlights || []).filter(function (h) { return h.id !== id; });
    chrome.storage.local.set({ highlights: list }, function () {
      chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        if (tabs[0]) loadHighlights(tabs[0].url);
      });
    });
  });
}

function clearAll(url) {
  chrome.storage.local.get('highlights', function (result) {
    const list = (result.highlights || []).filter(function (h) { return h.url !== url; });
    chrome.storage.local.set({ highlights: list }, function () {
      renderList([]);
    });
  });
}

// 초기 로드
chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
  if (!tabs[0]) return;
  const url = tabs[0].url;

  loadHighlights(url);

  document.getElementById('btn-clear-all').addEventListener('click', function () {
    if (confirm('이 페이지의 하이라이트를 모두 삭제할까요?')) {
      clearAll(url);
    }
  });
});
