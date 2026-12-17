(function () {
  'use strict';

  var rows = Array.prototype.slice.call(document.querySelectorAll('#work .work-row'));
  var pager = document.getElementById('workPager');
  var status = document.getElementById('workPageStatus');
  var prev = document.getElementById('workPrev');
  var next = document.getElementById('workNext');
  var numbers = document.getElementById('workPageNumbers');

  if (!rows.length || !pager || !status || !prev || !next || !numbers) return;

  var perPage = 4;
  var currentPage = 1;
  var totalPages = Math.ceil(rows.length / perPage);

  function pageOf(row) {
    return Math.floor(rows.indexOf(row) / perPage) + 1;
  }

  function updateUrl(value) {
    try {
      history.replaceState(null, '', value);
    } catch (error) {
      // Local file previews and embedded contexts may not expose history writes.
    }
  }

  function setPage(page, scroll) {
    if (!Number.isFinite(page)) page = 1;
    currentPage = Math.min(Math.max(page, 1), totalPages);

    rows.forEach(function (row, index) {
      row.hidden = Math.floor(index / perPage) + 1 !== currentPage;
    });

    status.textContent = '第 ' + currentPage + ' / ' + totalPages + ' 页';
    prev.disabled = currentPage === 1;
    next.disabled = currentPage === totalPages;
    numbers.textContent = '';

    for (var i = 1; i <= totalPages; i += 1) {
      (function (pageNumber) {
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'page-number';
        button.textContent = String(pageNumber);
        button.setAttribute('aria-label', '第 ' + pageNumber + ' 页');
        if (pageNumber === currentPage) {
          button.setAttribute('aria-current', 'page');
        }
        button.addEventListener('click', function () {
          switchPage(pageNumber);
        });
        numbers.appendChild(button);
      })(i);
    }

    if (scroll) {
      var marker = document.getElementById('work');
      if (marker) marker.scrollIntoView({ block: 'start' });
    }
  }

  function switchPage(page) {
    setPage(page, true);
    updateUrl('#work-page-' + currentPage);
  }

  function syncFromHash() {
    var hash = window.location.hash.slice(1);

    if (hash.indexOf('work-page-') === 0) {
      var page = parseInt(hash.slice('work-page-'.length), 10);
      setPage(page || 1, false);
      return;
    }

    if (hash.indexOf('work-') === 0) {
      var target = document.getElementById(hash);
      if (target) {
        setPage(pageOf(target), false);
        window.setTimeout(function () {
          target.scrollIntoView({ block: 'center' });
        }, 0);
        return;
      }
    }

    setPage(1, false);
  }

  prev.addEventListener('click', function () {
    if (currentPage > 1) switchPage(currentPage - 1);
  });

  next.addEventListener('click', function () {
    if (currentPage < totalPages) switchPage(currentPage + 1);
  });

  window.addEventListener('hashchange', syncFromHash);

  pager.hidden = false;
  syncFromHash();
})();
