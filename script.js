// 元素引用
const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const list = document.getElementById('task-list');
const emptyTip = document.getElementById('empty');
const listFooter = document.getElementById('list-footer');
const clearBtn = document.getElementById('clear-completed');

// 生成一条任务的 DOM 结构
function createTaskItem(text) {
  const item = document.createElement('li');
  item.className = 'task';

  const label = document.createElement('label');
  label.className = 'task__body';

  const checkbox = document.createElement('input');
  checkbox.className = 'task__checkbox';
  checkbox.type = 'checkbox';
  checkbox.setAttribute('aria-label', '标记任务完成');

  const content = document.createElement('span');
  content.className = 'task__text';
  content.textContent = text;

  label.append(checkbox, content);

  const removeBtn = document.createElement('button');
  removeBtn.className = 'task__remove';
  removeBtn.type = 'button';
  removeBtn.textContent = '×';
  removeBtn.title = '删除任务';
  removeBtn.setAttribute('aria-label', '删除任务');

  item.append(label, removeBtn);
  return item;
}

// 根据列表数量切换空状态提示
function updateEmptyTip() {
  emptyTip.hidden = list.children.length > 0;
}

// 没有已完成任务时隐藏"清除已完成"按钮
function updateListFooter() {
  listFooter.hidden = list.querySelectorAll('.task--done').length === 0;
}

// 新增任务
form.addEventListener('submit', function (event) {
  event.preventDefault();

  const text = input.value.trim();
  if (text === '') {
    input.focus();
    return;
  }

  list.append(createTaskItem(text));
  updateEmptyTip();
  updateListFooter();

  input.value = '';
  input.focus();
});

// 标记完成 / 取消完成（勾选状态变化时同步样式）
list.addEventListener('change', function (event) {
  const checkbox = event.target;

  if (!checkbox.classList.contains('task__checkbox')) {
    return;
  }

  checkbox.closest('.task').classList.toggle('task--done', checkbox.checked);
  updateListFooter();
});

// 删除任务
list.addEventListener('click', function (event) {
  const removeBtn = event.target.closest('.task__remove');

  if (!removeBtn) {
    return;
  }

  removeBtn.closest('.task').remove();
  updateEmptyTip();
  updateListFooter();
});

// 清除已完成任务
clearBtn.addEventListener('click', function () {
  list.querySelectorAll('.task--done').forEach(function (item) {
    item.remove();
  });

  updateEmptyTip();
  updateListFooter();
});

// ---------------- 今日天气（Open-Meteo） ----------------

// 北京坐标 + 需要的当前天气字段，时区用北京时间
const WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast' +
  '?latitude=39.9042&longitude=116.4074' +
  '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m' +
  '&timezone=Asia%2FShanghai';

// WMO 天气代码对照（Open-Meteo 文档中的 weather code）
const WEATHER_CODES = {
  0: '晴',
  1: '大致晴朗',
  2: '局部多云',
  3: '阴',
  45: '雾',
  48: '雾凇',
  51: '轻毛毛雨',
  53: '毛毛雨',
  55: '浓毛毛雨',
  56: '冻毛毛雨',
  57: '强冻毛毛雨',
  61: '小雨',
  63: '中雨',
  65: '大雨',
  66: '冻雨',
  67: '强冻雨',
  71: '小雪',
  73: '中雪',
  75: '大雪',
  77: '雪粒',
  80: '小阵雨',
  81: '阵雨',
  82: '强阵雨',
  85: '小阵雪',
  86: '大阵雪',
  95: '雷暴',
  96: '雷暴伴小冰雹',
  99: '雷暴伴大冰雹'
};

const weatherBody = document.getElementById('weather-body');
const weatherError = document.getElementById('weather-error');
const weatherTime = document.getElementById('weather-time');
const weatherTemp = document.getElementById('weather-temp');
const weatherDesc = document.getElementById('weather-desc');
const weatherFeels = document.getElementById('weather-feels');
const weatherWind = document.getElementById('weather-wind');

// 把 current 里的字段渲染到卡片上
function renderWeather(current) {
  const { temperature_2m, apparent_temperature, weather_code, wind_speed_10m, time } = current;

  weatherTemp.textContent = Math.round(temperature_2m);
  weatherDesc.textContent =
    (WEATHER_CODES[weather_code] || '未知天气') + ' · 代码 ' + weather_code;
  weatherFeels.textContent = Math.round(apparent_temperature) + ' °C';
  weatherWind.textContent = Math.round(wind_speed_10m) + ' km/h';
  weatherTime.textContent = '更新于 ' + time.slice(11, 16);

  weatherBody.hidden = false;
  weatherError.hidden = true;
}

// 请求失败时只替换成提示文案
function renderWeatherError() {
  weatherBody.hidden = true;
  weatherError.hidden = false;
  weatherTime.textContent = '';
}

// 发起请求并处理结果
async function loadWeather() {
  try {
    const response = await fetch(WEATHER_URL);

    if (!response.ok) {
      throw new Error('HTTP ' + response.status);
    }

    const data = await response.json();

    if (!data.current || typeof data.current.temperature_2m !== 'number') {
      throw new Error('返回数据缺少当前天气');
    }

    renderWeather(data.current);
  } catch (error) {
    console.warn('天气获取失败：', error);
    renderWeatherError();
  }
}

loadWeather();