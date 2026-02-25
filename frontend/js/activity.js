document.addEventListener('DOMContentLoaded', () => {
  Auth.requireAuth();
  Auth.attachLogout();

  const form = document.getElementById('activityForm');
  const outputEl = document.getElementById('activityOutput');
  const errorEl = document.getElementById('activityError');
  const historyEl = document.getElementById('history');
  const submitBtn = document.getElementById('activitySubmit');

  const setLoading = (loading) => {
    if (!submitBtn) return;
    submitBtn.disabled = loading;
    submitBtn.innerHTML = loading
      ? '<span class="spinner"></span> Generating...'
      : 'Suggest Activity';
  };

  const renderActivity = (data) => {
    if (!data || !data.output) {
      outputEl.innerHTML = '<p class="output-text">No activity generated yet.</p>';
      return;
    }
    const { title, overview, steps, timeBreakdown } = data.output;
    const stepsHtml = (steps || [])
      .map((step, idx) => `<li><strong>Step ${idx + 1}:</strong> ${step}</li>`)
      .join('');
    outputEl.innerHTML = `
      <div class="output-block">
        <div class="output-heading">Title</div>
        <p class="output-text">${title}</p>
      </div>
      <div class="output-block">
        <div class="output-heading">Overview</div>
        <p class="output-text">${overview}</p>
      </div>
      <div class="output-block">
        <div class="output-heading">Steps</div>
        <ol class="output-text" style="padding-left:18px; margin-top:4px;">
          ${stepsHtml || '<li>No steps provided.</li>'}
        </ol>
      </div>
      <div class="output-block">
        <div class="output-heading">Time Breakdown</div>
        <p class="output-text">${timeBreakdown}</p>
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
      .filter((i) => i.type === 'activity')
      .slice(0, 5)
      .map((item) => {
        const created = new Date(item.createdAt).toLocaleString();
        const input = item.input || {};
        return `
          <div class="history-item">
            <div class="history-meta">
              <span class="history-type">ACTIVITY</span>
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

    historyEl.innerHTML = html || '<p class="muted">No recent activities.</p>';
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
          time: form.time.value.trim(),
        };
        const res = await Auth.authorizedFetch(`${Auth.API_BASE}/ai/activity`, {
          method: 'POST',
          body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to generate activity');
        }
        renderActivity(data);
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
