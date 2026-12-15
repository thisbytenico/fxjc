import { graphic } from 'echarts';

export function chartOption(title, field, colors, statistics, mockRows, isExpanded, scale) {
  const designPx = value => Math.round(value * scale * 100) / 100;
  const fontSize = designPx(18);
  const rows = mockRows ?? statistics;
  const names = rows.map(function (item) { return item.name; });
  const backgroundData = names.map(function () { return 500; });
  const dataGradient = new graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: colors[0] },
    { offset: 0.55, color: colors[1] },
    { offset: 1, color: colors[2] }
  ]);
  return {
    animationDuration: 900,
    grid: {
      top: designPx(48),
      right: designPx(12),
      bottom: designPx(isExpanded ? 90 : 12),
      left: designPx(isExpanded ? 48 : 12),
      containLabel: !isExpanded
    },
    tooltip: {
      trigger: "axis",
      renderMode: "richText",
      axisPointer: { type: "shadow" },
      backgroundColor: "rgba(2, 23, 58, 0.94)",
      borderColor: "#24bce7",
      borderWidth: designPx(1),
      textStyle: { color: "#fff", fontSize: isExpanded ? designPx(14) : fontSize }
    },
    legend: {
      top: 0,
      right: designPx(12),
      align: "right",
      selectedMode: false,
      data: [title],
      textStyle: { color: "rgba(229,240,251,.64)", fontSize: isExpanded ? designPx(16) : fontSize },
      itemWidth: designPx(18),
      itemHeight: designPx(9)
    },
    xAxis: {
      type: "category",
      data: names,
      axisLine: { lineStyle: { color: "rgba(91, 151, 201, .42)" } },
      axisTick: { show: false },
      axisLabel: { color: "rgba(224, 231, 241, .65)", rotate: 50, interval: 0, fontSize: fontSize }
    },
    yAxis: {
      type: "value",
      min: 0,
      max: function (value) { return Math.max(500, Math.ceil(value.max / 100) * 100); },
      splitNumber: 5,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: "rgba(224, 231, 241, .65)", fontSize: isExpanded ? designPx(16) : fontSize },
      splitLine: { lineStyle: { color: "rgba(74, 123, 174, .28)" } }
    },
    dataZoom: names.length > 20 ? [{ type: "inside", start: 0, end: isExpanded || mockRows ? 100 : 72, zoomLock: false }] : [],
    series: [
      {
        name: title + "背景",
        type: "bar",
        z: 1,
        silent: true,
        data: backgroundData,
        barWidth: designPx(12),
        barGap: "-100%",
        barCategoryGap: "60%",
        itemStyle: { color: "rgba(91, 112, 137, 0.42)" },
        tooltip: { show: false }
      },
      {
        name: title,
        type: "bar",
        z: 2,
        data: rows.map(function (item) { return item[field]; }),
        barWidth: designPx(12),
        barGap: "-100%",
        barCategoryGap: "60%",
        itemStyle: { color: dataGradient }
      }
    ]
  };
}
