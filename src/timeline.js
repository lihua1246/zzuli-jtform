function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatDateTime(date) {
  return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate()) +
    ' ' + pad2(date.getHours()) + ':' + pad2(date.getMinutes());
}

function parseDateTime(str) {
  if (!str) return null;
  var normalized = String(str).trim();
  if (normalized.indexOf(' ') !== -1) {
    var parts = normalized.split(' ');
    var dateParts = parts[0].split('-').map(Number);
    var timeParts = parts[1].split(':').map(Number);
    return new Date(dateParts[0], dateParts[1] - 1, dateParts[2], timeParts[0], timeParts[1] || 0);
  }
  var dateOnly = normalized.split('-').map(Number);
  return new Date(dateOnly[0], dateOnly[1] - 1, dateOnly[2], 9, 48);
}

function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60000);
}

function addDays(date, days) {
  var result = new Date(date.getTime());
  result.setDate(result.getDate() + days);
  return result;
}

function buildTimelineNodes(formData) {
  var studentName = (formData.name || '').trim();
  var tutorName = (formData.tutorName || '').trim();
  var opinion = (formData.tutorOpinion || '同意。').trim();

  var applyTime = parseDateTime(formData.applyDateTime || formData.applyDate);
  var sendTime = addMinutes(applyTime, 1);
  var viewTime = addDays(applyTime, 3);
  viewTime.setHours(17, 40, 0, 0);
  var auditTime = addMinutes(viewTime, 1);

  return [
    {
      avatar: studentName,
      rows: [
        { label: '环 节 名 称', value: '申请' },
        { label: '办 理 人', value: studentName },
        { label: '办 理 时 间', value: formatDateTime(applyTime) }
      ]
    },
    {
      avatar: tutorName,
      rows: [
        { label: '环 节 名 称', value: '辅导员审核' },
        { label: '办 理 人', value: tutorName },
        { label: '办 理 时 间', value: formatDateTime(auditTime) },
        { label: '查 看 时 间', value: formatDateTime(viewTime) },
        { label: '办 理 意 见', value: opinion }
      ],
      dividerAfter: true,
      rowsAfterDivider: [
        { label: '发 送 人', value: studentName },
        { label: '发 送 时 间', value: formatDateTime(sendTime) }
      ]
    },
    {
      avatar: tutorName,
      rows: [
        { label: '环 节 名 称', value: '通过' }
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
    html += '<div class="timeline-avatar">' + node.avatar + '</div>';
    html += '<div class="timeline-card">';
    node.rows.forEach(function(row) {
      html += '<div class="timeline-card-row">';
      html += '<span class="timeline-label">' + row.label + '：</span>';
      html += '<span class="timeline-value">' + row.value + '</span>';
      html += '</div>';
    });
    if (node.dividerAfter) {
      html += '<div class="timeline-card-divider"></div>';
      if (node.rowsAfterDivider) {
        node.rowsAfterDivider.forEach(function(row) {
          html += '<div class="timeline-card-row">';
          html += '<span class="timeline-label">' + row.label + '：</span>';
          html += '<span class="timeline-value">' + row.value + '</span>';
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
