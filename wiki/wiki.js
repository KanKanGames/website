(function () {
  var wikiRoot = (document.body && document.body.getAttribute('data-wiki-root')) || '';

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function routeToHref(route) {
    if (!route || route === '/') return wikiRoot || './';
    return wikiRoot + route.replace(/^\//, '').replace(/\/+$/, '') + '/';
  }

  // Drawer open/close
  var drawerBtn = document.getElementById('wiki-drawer-btn');
  var backdrop = document.getElementById('wiki-drawer-backdrop');
  if (drawerBtn) {
    drawerBtn.addEventListener('click', function () {
      document.body.classList.toggle('wiki-drawer-open');
    });
  }
  if (backdrop) {
    backdrop.addEventListener('click', function () {
      document.body.classList.remove('wiki-drawer-open');
    });
  }

  // Collapsible TOC toggle
  document.addEventListener('click', function (e) {
    var toggleBtn = e.target.closest('.wiki-toc-toggle');
    if (!toggleBtn) return;
    var toc = toggleBtn.closest('.wiki-toc');
    if (!toc) return;
    var collapsed = toc.classList.toggle('is-collapsed');
    toggleBtn.textContent = collapsed ? '[show]' : '[hide]';
  });

  // Search
  var searchWrap = document.querySelector('#wiki-banner-search .search');
  var input = searchWrap && searchWrap.querySelector('input');
  var clearBtn = searchWrap && searchWrap.querySelector('.clear-button');
  var panel = searchWrap && searchWrap.querySelector('.results-panel');
  var searchIndex = null;
  var searchPromise = null;

  function loadSearchIndex() {
    if (searchPromise) return searchPromise;
    searchPromise = fetch(wikiRoot + '_media/search-index.json')
      .then(function (res) { return res.ok ? res.json() : []; })
      .then(function (data) {
        searchIndex = Array.isArray(data) ? data : [];
        return searchIndex;
      })
      .catch(function () {
        searchIndex = [];
        return searchIndex;
      });
    return searchPromise;
  }

  function highlightTerm(text, query) {
    var safe = escapeHtml(text);
    if (!query) return safe;
    var escapedQ = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp('(' + escapedQ + ')', 'ig'), '<span class="search-keyword">$1</span>');
  }

  function makeSnippet(text, qLower) {
    if (!text) return '';
    var idx = text.toLowerCase().indexOf(qLower);
    if (idx === -1) return text.slice(0, 110) + (text.length > 110 ? '...' : '');
    var start = Math.max(0, idx - 36);
    var end = Math.min(text.length, idx + qLower.length + 74);
    return (start > 0 ? '...' : '') + text.slice(start, end) + (end < text.length ? '...' : '');
  }

  function renderSearchResults(query) {
    if (!panel) return;
    var raw = String(query || '').trim();
    var q = raw.toLowerCase();

    if (clearBtn) {
      clearBtn.classList.toggle('show', raw.length > 0);
    }

    if (q.length < 2) {
      panel.innerHTML = '';
      panel.classList.remove('show');
      return;
    }

    if (!searchIndex || !searchIndex.length) {
      panel.innerHTML = '<div class="matching-post"><p>Loading search index...</p></div>';
      panel.classList.add('show');
      return;
    }

    var prefix = [];
    var contains = [];
    var contentHits = [];

    for (var i = 0; i < searchIndex.length; i++) {
      var item = searchIndex[i];
      var nameLower = (item.name || '').toLowerCase();
      var catLower = (item.category || '').toLowerCase();
      if (nameLower.indexOf(q) === 0) {
        prefix.push(item);
      } else if (nameLower.indexOf(q) !== -1 || catLower.indexOf(q) !== -1) {
        contains.push(item);
      } else {
        var headingsStr = (item.headings || []).join(' • ');
        var inHeadings = headingsStr.toLowerCase().indexOf(q) !== -1;
        var inBody = (item.excerpt || '').toLowerCase().indexOf(q) !== -1;
        if (inHeadings || inBody) {
          contentHits.push({
            item: item,
            snippet: inHeadings ? makeSnippet(headingsStr, q) : makeSnippet(item.excerpt, q),
          });
        }
      }
    }

    var direct = prefix.concat(contains).slice(0, 8);
    var html = '';

    if (direct.length) {
      html += '<div class="wiki-quick-matches"><div class="wiki-quick-label">Direct Pages</div>';
      for (var d = 0; d < direct.length; d++) {
        var m = direct[d];
        var iconHtml = m.icon ? '<img src="' + escapeHtml(wikiRoot + m.icon) + '" alt="" class="wiki-sprite" />' : '';
        html +=
          '<a class="wiki-quick-match" href="' + escapeHtml(routeToHref(m.route)) + '">' +
            '<span class="wiki-quick-match-left">' + iconHtml + '<span>' + highlightTerm(m.name, raw) + '</span></span>' +
            '<span class="wiki-quick-cat">' + escapeHtml(m.category || '') + (m.fullOnly ? ' 🔒' : '') + '</span>' +
          '</a>';
      }
      html += '</div>';
    }

    var posts = contentHits.slice(0, 8);
    if (posts.length) {
      for (var c = 0; c < posts.length; c++) {
        var hit = posts[c];
        html +=
          '<div class="matching-post">' +
            '<a href="' + escapeHtml(routeToHref(hit.item.route)) + '">' +
              '<h2>' + escapeHtml(hit.item.name) + '</h2>' +
              '<p>' + highlightTerm(hit.snippet, raw) + '</p>' +
            '</a>' +
          '</div>';
      }
    }

    if (!html) {
      html = '<div class="matching-post"><p>No results found.</p></div>';
    }

    panel.innerHTML = html;
    panel.classList.add('show');
  }

  if (input && panel) {
    input.addEventListener('focus', function () {
      loadSearchIndex().then(function () {
        if (input.value.trim().length >= 2) renderSearchResults(input.value);
      });
    });
    input.addEventListener('input', function () {
      var val = input.value;
      loadSearchIndex().then(function () {
        renderSearchResults(val);
      });
    });
    panel.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        panel.classList.remove('show');
      }
    });
  }

  if (clearBtn && input && panel) {
    clearBtn.addEventListener('click', function () {
      input.value = '';
      clearBtn.classList.remove('show');
      panel.innerHTML = '';
      panel.classList.remove('show');
      input.focus();
    });
  }

  document.addEventListener('click', function (e) {
    if (panel && searchWrap && !searchWrap.contains(e.target)) {
      panel.classList.remove('show');
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      document.body.classList.remove('wiki-drawer-open');
      if (panel) panel.classList.remove('show');
    }
  });
})();
