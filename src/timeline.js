function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatDateTime(date) {
  return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate()) +
    ' ' + pad2(date.getHours()) + ':' + pad2(date.getMinutes());
}

function parseDateTime(str, defaultHour, defaultMinute) {
  if (!str) return null;
  var normalized = String(str).trim().replace('T', ' ');
  if (normalized.indexOf(' ') !== -1) {
    var parts = normalized.split(' ');
    var dateParts = parts[0].split('-').map(Number);
    var timeParts = parts[1].split(':').map(Number);
    return new Date(dateParts[0], dateParts[1] - 1, dateParts[2], timeParts[0], timeParts[1] || 0);
  }
  var dateOnly = normalized.split('-').map(Number);
  return new Date(
    dateOnly[0],
    dateOnly[1] - 1,
    dateOnly[2],
    typeof defaultHour === 'number' ? defaultHour : 9,
    typeof defaultMinute === 'number' ? defaultMinute : 48
  );
}

function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60000);
}

function withTime(date, hours, minutes) {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    hours,
    minutes,
    0,
    0
  );
}

function hashString(str) {
  var hash = 0;
  var normalized = String(str || '');
  for (var i = 0; i < normalized.length; i += 1) {
    hash = ((hash << 5) - hash) + normalized.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function buildAuditTime(baseDate, seed) {
  var ranges = [
    { start: 10 * 60, end: 11 * 60 + 30 },
    { start: 14 * 60 + 30, end: 17 * 60 + 30 }
  ];
  var hash = hashString(seed);
  var range = ranges[hash % ranges.length];
  var minuteOfDay = range.start + (hash % (range.end - range.start + 1));
  return withTime(baseDate, Math.floor(minuteOfDay / 60), minuteOfDay % 60);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildTimelineNodes(formData) {
  var studentName = (formData.name || '').trim();
  var tutorName = (formData.tutorName || '').trim();
  var opinion = (formData.tutorOpinion || '同意。').trim();

  var applyDate = parseDateTime(formData.applyDate, 10, 0);
  var auditDate = parseDateTime(formData.tutorAuditTime || formData.applyDate, 10, 0);
  if (!applyDate || !auditDate) return [];

  var auditTime = buildAuditTime(
    auditDate,
    [formData.applyDate, formData.tutorAuditTime, studentName, tutorName].join('|')
  );
  var viewTime = addMinutes(auditTime, -1);
  var applyTime = addMinutes(auditTime, -120);
  var sendTime = addMinutes(applyTime, 1);

  return [
    {
      avatar: studentName,
      rows: [
        { label: '环节名称', value: '申请' },
        { label: '办理人', value: studentName },
        { label: '办理时间', value: formatDateTime(applyTime) }
      ]
    },
    {
      avatar: tutorName,
      rows: [
        { label: '环节名称', value: '辅导员审核' },
        { label: '办理人', value: tutorName },
        { label: '办理时间', value: formatDateTime(auditTime) },
        { label: '查看时间', value: formatDateTime(viewTime) },
        { label: '办理意见', value: opinion }
      ],
      dividerAfter: true,
      rowsAfterDivider: [
        { label: '发送人', value: studentName },
        { label: '发送时间', value: formatDateTime(sendTime) }
      ]
    },
    {
      avatar: tutorName,
      cardClass: 'timeline-card-pass',
      rows: [
        { label: '环节名称', value: '通过' }
      ]
    }
  ];
}

function renderTimeline(nodes) {
  var container = document.querySelector('.timeline');
  if (!container || !nodes || !nodes.length) return;

  var html = '';
  nodes.forEach(function(node, i) {
    var isLast = i === nodes.length - 1;
    html += '<div class="timeline-item' + (isLast ? ' timeline-item-last' : '') + '">';
    html += '<div class="timeline-avatar">' + escapeHtml(node.avatar) + '</div>';
    html += '<div class="timeline-card' + (node.cardClass ? ' ' + node.cardClass : '') + '">';
    node.rows.forEach(function(row) {
      html += '<div class="timeline-card-row">';
      html += '<span class="timeline-label"><span class="timeline-label-text">' + escapeHtml(row.label) + '</span><span class="timeline-label-colon">：</span></span>';
      html += '<span class="timeline-value">' + escapeHtml(row.value) + '</span>';
      html += '</div>';
    });
    if (node.dividerAfter) {
      html += '<div class="timeline-card-divider"></div>';
      if (node.rowsAfterDivider) {
        node.rowsAfterDivider.forEach(function(row) {
          html += '<div class="timeline-card-row">';
          html += '<span class="timeline-label"><span class="timeline-label-text">' + escapeHtml(row.label) + '</span><span class="timeline-label-colon">：</span></span>';
          html += '<span class="timeline-value">' + escapeHtml(row.value) + '</span>';
          html += '</div>';
        });
      }
    }
    html += '</div></div>';
  });
  container.innerHTML = html;
}

window.buildTimelineNodes = buildTimelineNodes;
window.renderTimeline = renderTimeline;
