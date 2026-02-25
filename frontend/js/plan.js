document.addEventListener('DOMContentLoaded', () => {
  Auth.requireAuth();
  Auth.attachLogout();

  const form = document.getElementById('planForm');
  const outputEl = document.getElementById('planOutput');
  const errorEl = document.getElementById('planError');
  const historyEl = document.getElementById('history');
  const submitBtn = document.getElementById('planSubmit');

  const setLoading = (loading) => {
    if (!submitBtn) return;
    submitBtn.disabled = loading;
    submitBtn.innerHTML = loading
      ? '<span class="spinner"></span> Generating...'
      : 'Generate Plan';
  };

  const renderPlan = (data) => {
    if (!data || !data.output) {
      outputEl.innerHTML = '<p class="output-text">No plan generated yet.</p>';
      return;
    }
    const { overview, timeBreakdown, activity, assessment } = data.output;
    const segments = (timeBreakdown || [])
      .map(
        (segment) =>
          `<li><strong>${segment.segment}</strong> &mdash; ${segment.minutes} min<br><span class="output-text">${segment.details}</span></li>`
      )
      .join('');

    outputEl.innerHTML = `
      <div class="output-block">
        <div class="output-heading">Overview</div>
        <p class="output-text">${overview}</p>
      </div>
      <div class="output-block">
        <div class="output-heading">Time Breakdown</div>
        <ul class="output-text" style="padding-left:18px; margin-top:4px;">
          ${segments || '<li>No breakdown provided.</li>'}
        </ul>
      </div>
      <div class="output-block">
        <div class="output-heading">Core Activity</div>
        <p class="output-text">${activity}</p>
      </div>
      <div class="output-block">
        <div class="output-heading">Assessment</div>
        <p class="output-text">${assessment}</p>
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
      .filter((i) => i.type === 'plan')
      .slice(0, 5)
      .map((item) => {
        const created = new Date(item.createdAt).toLocaleString();
        const input = item.input || {};
        return `
          <div class="history-item">
            <div class="history-meta">
              <span class="history-type">PLAN</span>
              <span>${created}</span>
            </div>
            <div class="history-body">
              <strong>${input.subject || ''}</strong> &middot;
              Grade ${input.grade || ''} &middot;
              ${input.topic || ''}
            </div>
          </div>
        `;
      })
      .join('');

    historyEl.innerHTML = html || '<p class="muted">No recent plans.</p>';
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
          subject: form.subject.value.trim(),
          grade: form.grade.value.trim(),
          topic: form.topic.value.trim(),
          duration: form.duration.value.trim(),
        };
        const res = await Auth.authorizedFetch(`${Auth.API_BASE}/ai/plan`, {
          method: 'POST',
          body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to generate plan');
        }
        renderPlan(data);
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
