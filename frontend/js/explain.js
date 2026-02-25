document.addEventListener('DOMContentLoaded', () => {
  Auth.requireAuth();
  Auth.attachLogout();

  const form = document.getElementById('explainForm');
  const outputEl = document.getElementById('explainOutput');
  const errorEl = document.getElementById('explainError');
  const historyEl = document.getElementById('history');
  const submitBtn = document.getElementById('explainSubmit');

  const setLoading = (loading) => {
    if (!submitBtn) return;
    submitBtn.disabled = loading;
    submitBtn.innerHTML = loading
      ? '<span class="spinner"></span> Explaining...'
      : 'Explain Simply';
  };

  const renderExplanation = (data) => {
    if (!data || !data.output) {
      outputEl.innerHTML = '<p class="output-text">No explanation generated yet.</p>';
      return;
    }

    const { simpleExplanation, example, story } = data.output;
    outputEl.innerHTML = `
      <div class="output-block">
        <div class="output-heading">Simple Explanation</div>
        <p class="output-text">${simpleExplanation}</p>
      </div>
      <div class="output-block">
        <div class="output-heading">Example</div>
        <p class="output-text">${example}</p>
      </div>
      <div class="output-block">
        <div class="output-heading">Story</div>
        <p class="output-text">${story}</p>
      </div>
    `;
  };

  const renderHistory = (items) => {
    if (!historyEl) return;
    if (!items || !items.length) {
      historyEl.innerHTML = '<p class="muted">No recent history.</p>';
      return;
    }

    const html = items
      .filter((i) => i.type === 'explain')
      .slice(0, 5)
      .map((item) => {
        const created = new Date(item.createdAt).toLocaleString();
        const input = item.input || {};
        return `
          <div class="history-item">
            <div class="history-meta">
              <span class="history-type">EXPLAIN</span>
              <span>${created}</span>
            </div>
            <div class="history-body">
              <strong>${input.topic || ''}</strong>
            </div>
          </div>
        `;
      })
      .join('');

    historyEl.innerHTML = html || '<p class="muted">No recent explanations.</p>';
  };

  const loadHistory = async () => {
    try {
      const res = await Auth.authorizedFetch(`${Auth.API_BASE}/history`);
      const data = await res.json();
      renderHistory(data.history || []);
    } catch {
      if (historyEl) historyEl.innerHTML = '<p class="muted">Unable to load history.</p>';
    }
  };

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errorEl.textContent = '';
      setLoading(true);
      try {
        const body = {
          topic: form.topic.value.trim(),
        };
        const res = await Auth.authorizedFetch(`${Auth.API_BASE}/ai/explain`, {
          method: 'POST',
          body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to generate explanation');
        }
        renderExplanation(data);
        loadHistory();
      } catch (err) {
        errorEl.textContent = err.message;
      } finally {
        setLoading(false);
      }
    });
  }

  loadHistory();
});
