// 保存数据到localStorage的KEY名称
const STORAGE_KEY = 'leaveFormData_v1';

// 使用Unicode安全的编码解码函数
function encodeData(data) {
  return encodeURIComponent(JSON.stringify(data));
}

function decodeData(encodedData) {
  try {
    return JSON.parse(decodeURIComponent(encodedData));
  } catch (e) {
    console.error('解码数据失败:', e);
    return null;
  }
}

// 从表单收集当前数据
function collectFormData() {
  const formData = {};
  const form = document.getElementById('leaveForm');

  const textInputs = form.querySelectorAll('input[type="text"], input[type="tel"], input[type="date"], select');
  textInputs.forEach(input => {
    formData[input.id] = input.value;
  });

  const radioGroups = ['gender', 'leaveType', 'agent', 'parentAware'];
  radioGroups.forEach(groupName => {
    const checkedRadio = form.querySelector(`input[name="${groupName}"]:checked`);
    formData[groupName] = checkedRadio ? checkedRadio.value : '';
  });

  const leaveStart = document.getElementById('leaveStart').value;
  const leaveEnd = document.getElementById('leaveEnd').value;

  if (leaveStart && leaveEnd) {
    const start = new Date(leaveStart);
    const end = new Date(leaveEnd);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    formData.leaveDays = diffDays;
    document.getElementById('leaveDays').textContent = diffDays;
  }

  const applyDateElement = document.getElementById('applyDate');
  if (applyDateElement && applyDateElement.value) {
    const applyDate = new Date(applyDateElement.value);
    formData.applyDateTime = `${applyDate.getFullYear()}-${String(applyDate.getMonth() + 1).padStart(2, '0')}-${String(applyDate.getDate()).padStart(2, '0')} ${String(new Date().getHours()).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`;
    formData.applyDate = applyDateElement.value;
    formData.sealTime = `${applyDate.getFullYear()}-${String(applyDate.getMonth() + 1).padStart(2, '0')}-${String(applyDate.getDate()).padStart(2, '0')} 00:00`;
  }

  return formData;
}

// 保存表单数据到localStorage
function saveFormData() {
  const formData = collectFormData();

  try {
    localStorage.setItem(STORAGE_KEY, encodeData(formData));
  } catch (e) {
    console.error('保存数据失败:', e);
  }
}

// 从localStorage加载表单数据
function loadFormData() {
  try {
    const encodedData = localStorage.getItem(STORAGE_KEY);
    if (!encodedData) return;

    const formData = decodeData(encodedData);
    if (!formData) return;

    const form = document.getElementById('leaveForm');

    Object.keys(formData).forEach(key => {
      const element = document.getElementById(key);
      if (element && (element.tagName === 'INPUT' || element.tagName === 'SELECT')) {
        element.value = formData[key];
      } else if (key === 'leaveDays') {
        const daysElement = document.getElementById('leaveDays');
        if (daysElement) {
          daysElement.textContent = formData[key];
        }
      }
    });

    const radioGroups = ['gender', 'leaveType', 'agent', 'parentAware'];
    radioGroups.forEach(groupName => {
      if (formData[groupName]) {
        const radio = form.querySelector(`input[name="${groupName}"][value="${formData[groupName]}"]`);
        if (radio) {
          radio.checked = true;
        }
      }
    });
  } catch (e) {
    console.error('加载数据失败:', e);
  }
}

// 计算请假天数
function calculateLeaveDays() {
  const leaveStart = document.getElementById('leaveStart').value;
  const leaveEnd = document.getElementById('leaveEnd').value;

  if (leaveStart && leaveEnd) {
    const start = new Date(leaveStart);
    const end = new Date(leaveEnd);

    if (end < start) {
      alert('结束日期不能早于开始日期');
      document.getElementById('leaveEnd').value = leaveStart;
      document.getElementById('leaveDays').textContent = '1';
      return;
    }

    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    document.getElementById('leaveDays').textContent = diffDays;
  }
}

// 表单验证
function validateForm() {
  const requiredFields = [
    { id: 'name', name: '姓名' },
    { id: 'applyDate', name: '申请日期' },
    { id: 'tutorName', name: '辅导员姓名' },
    { id: 'contact', name: '联系方式' },
    { name: 'gender', type: 'radio', label: '性别' },
    { id: 'ethnic', name: '民族' },
    { name: 'leaveType', type: 'radio', label: '请假类型' },
    { name: 'agent', type: 'radio', label: '是否代请假' },
    { id: 'leaveStart', name: '请假开始时间' },
    { id: 'leaveEnd', name: '请假结束时间' },
    { name: 'parentAware', type: 'radio', label: '家长是否知晓' },
    { id: 'destinationType', name: '请假去向类型' },
    { id: 'destinationDetail', name: '请假去向（具体地点）' },
    { id: 'reason', name: '请假事由' }
  ];

  for (const field of requiredFields) {
    if (field.type === 'radio') {
      const checked = document.querySelector(`input[name="${field.name}"]:checked`);
      if (!checked) {
        alert(`请选择${field.label}`);
        return false;
      }
    } else {
      const element = document.getElementById(field.id);
      if (!element.value.trim()) {
        alert(`请填写${field.name}`);
        element.focus();
        return false;
      }
    }
  }

  return true;
}

// 初始化表单事件
function initForm() {
  loadFormData();

  document.getElementById('leaveStart').addEventListener('change', function() {
    calculateLeaveDays();
    saveFormData();
  });

  document.getElementById('leaveEnd').addEventListener('change', function() {
    calculateLeaveDays();
    saveFormData();
  });

  const form = document.getElementById('leaveForm');
  const inputs = form.querySelectorAll('input, select');
  inputs.forEach(input => {
    input.addEventListener('change', saveFormData);
    input.addEventListener('blur', saveFormData);
  });

  const btnNext = document.getElementById('btnNext');
  if (btnNext) {
    btnNext.addEventListener('click', function(e) {
      e.preventDefault();
      if (validateForm()) {
        saveFormData();
        window.location.href = 'preview.html';
      }
    });
  }

  document.getElementById('backBtn').addEventListener('click', function() {
    history.back();
  });

  document.getElementById('closeBtn').addEventListener('click', function() {
    if (confirm('确定要关闭页面吗？')) {
      window.close();
      window.location.href = 'about:blank';
    }
  });

  // 标签切换
  var formSection = document.getElementById('formSection');
  var processSection = document.getElementById('processSection');
  var formFooter = document.querySelector('.form-footer');

  function showRegisterTab() {
    document.getElementById('tabRegister').classList.add('active');
    document.getElementById('tabProcess').classList.remove('active');
    formSection.style.display = 'block';
    processSection.style.display = 'none';
    if (formFooter) formFooter.style.display = 'flex';
  }

  function showProcessTab() {
    if (!validateForm()) {
      showRegisterTab();
      return;
    }

    saveFormData();
    window.renderTimeline(window.buildTimelineNodes(collectFormData()));

    document.getElementById('tabProcess').classList.add('active');
    document.getElementById('tabRegister').classList.remove('active');
    formSection.style.display = 'none';
    processSection.style.display = 'block';
    if (formFooter) formFooter.style.display = 'none';
  }

  document.getElementById('tabRegister').addEventListener('click', showRegisterTab);
  document.getElementById('tabProcess').addEventListener('click', showProcessTab);

  calculateLeaveDays();

  window.addEventListener('beforeunload', saveFormData);
}

document.addEventListener('DOMContentLoaded', initForm);
