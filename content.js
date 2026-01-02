(() => {
  const supportedDomains = {
    messenger: "messenger.com",
    instagram: "instagram.com"
  };

  const currentDomain = window.location.hostname;
  let activeKey = null;

  // Xác định domain hiện tại
  for (const key in supportedDomains) {
    if (currentDomain.includes(supportedDomains[key])) {
      activeKey = key;
      break;
    }
  }

  if (!activeKey) return; // domain không hỗ trợ → dừng

  // Hàm blur text node recursive (dùng cho Instagram)
  function blurTextRecursive(node) {
    node.childNodes.forEach(child => {
      if (child.nodeType === Node.TEXT_NODE && child.textContent.trim() !== '') {
        if (!child.parentNode.classList.contains('text-blur')) {
          const wrapper = document.createElement('span');
          wrapper.classList.add('text-blur');
          wrapper.textContent = child.textContent;
          child.parentNode.replaceChild(wrapper, child);
        }
      } else if (child.nodeType === Node.ELEMENT_NODE &&
                 child.tagName !== 'IMG' &&
                 child.tagName !== 'SVG' &&
                 child.tagName !== 'VIDEO') {
        blurTextRecursive(child);
      }
    });
  }

  // Thêm style cho cả Messenger và Instagram
  const style = document.createElement('style');
  style.id = 'blur-extension-style';
  style.innerHTML = `
    /* Messenger: CSS blur trực tiếp */
    span.x1lliihq.messenger-blur {
      filter: blur(6px) !important;
      transition: filter 0.2s ease;
    }
    span.x1lliihq.messenger-blur:hover {
      filter: blur(0) !important;
    }

    /* Instagram: wrap text node */
    .text-blur {
      filter: blur(6px);
      transition: filter 0.2s ease;
      cursor: pointer;
      display: inline;
    }
    .text-blur:hover {
      filter: blur(0);
    }
  `;
  document.head.appendChild(style);

  // Lấy trạng thái bật/tắt từ Chrome storage
  chrome.storage.local.get([activeKey], (result) => {
    const enabled = result[activeKey];

    if (!enabled) {
      style.disabled = true;
      return;
    }

    // Chạy blur tùy domain
    if (activeKey === 'messenger') {
      document.querySelectorAll('span.x1lliihq').forEach(span => {
        span.classList.add('messenger-blur');
      });
    } else if (activeKey === 'instagram') {
      document.querySelectorAll('span.x1lliihq').forEach(blurTextRecursive);
    }
  });

  // MutationObserver cho dynamic content
  const observer = new MutationObserver(() => {
    chrome.storage.local.get([activeKey], (result) => {
      if (!result[activeKey]) return; // nếu tắt thì skip

      if (activeKey === 'messenger') {
        document.querySelectorAll('span.x1lliihq').forEach(span => {
          if (!span.classList.contains('messenger-blur')) {
            span.classList.add('messenger-blur');
          }
        });
      } else if (activeKey === 'instagram') {
        document.querySelectorAll('span.x1lliihq').forEach(blurTextRecursive);
      }
    });
  });

  observer.observe(document.body, { childList: true, subtree: true });

  // Lắng nghe toggle thay đổi từ popup
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (!changes[activeKey]) return;

    const enabled = changes[activeKey].newValue;
    style.disabled = !enabled;
  });

})();
