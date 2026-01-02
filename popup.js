document.addEventListener('DOMContentLoaded', () => {
  const toggles = {
    messenger: document.getElementById('toggleMess'),
    instagram: document.getElementById('toggleInsta')
  };

  // Load trạng thái lưu sẵn
  chrome.storage.local.get(Object.keys(toggles), (result) => {
    for (const key in toggles) {
      toggles[key].checked = result[key] || false;
    }
  });

  // Lắng nghe toggle và lưu vào storage
  for (const key in toggles) {
    toggles[key].addEventListener('change', (e) => {
      const obj = {};
      obj[key] = e.target.checked;
      chrome.storage.local.set(obj);
    });
  }
});
