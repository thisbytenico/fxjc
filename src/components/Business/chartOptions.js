import { graphic } from 'echarts';

export const fontFamily = 'Arial, "Microsoft YaHei", "PingFang SC", sans-serif';
export const gridColor = 'rgba(143, 166, 197, .21)';
export const axisColor = '#aab9c9';
const formatCount = new Intl.NumberFormat('zh-CN');

export const tooltip = {
    backgroundColor: 'rgba(4, 19, 44, .96)',
    borderColor: '#4199cb',
    textStyle: { color: '#f1f7ff' },
    valueFormatter: value => formatCount.format(value)
};

export const xAxis = (data, fontSize, options = {}) => ({
    type: 'category',
    data: data.map(item => item.name),
    axisTick: { show: false },
    axisLine: { lineStyle: { color: 'rgba(154, 175, 195, .45)' } },
    axisLabel: { interval: 0, color: '#e5ecfa', fontSize, ...options }
});

export const yAxis = (fontSize, options = {}) => ({
    type: 'value',
    axisLabel: { color: axisColor, fontSize },
    axisLine: { show: false },
    splitLine: { lineStyle: { color: gridColor } },
    ...options
});

export const rankingOption = (data, width, scale, { showValue = false, formatLabel = name => name } = {}) => {
    const categoryWidth = (width - 42 * scale) / Math.max(data.length, 1);
    const fontSize = Math.min(20 * scale, Math.max(9, categoryWidth * .55));
    const longestName = Math.min(10, Math.max(0, ...data.map(item => formatLabel(item.name).length)));
    const longestValue = Math.max(1, ...data.map(item => String(item.value).length));
    return {
        textStyle: { fontFamily },
        tooltip: { ...tooltip, trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: {
            left: 42 * scale,
            right: 0,
            top: (showValue ? 22 : 12) * scale,
            bottom: Math.ceil(longestName * fontSize * .78 + 16 * scale)
        },
        xAxis: xAxis(data, fontSize, {
            formatter: formatLabel,
            color: '#a1b0c3',
            rotate: 48,
            hideOverlap: true,
            margin: 10 * scale,
            width: fontSize * 10,
            overflow: 'truncate'
        }),
        yAxis: yAxis(15 * scale, { min: 0, splitNumber: 5 }),
        series: [{
            type: 'bar',
            data,
            barWidth: Math.max(2, Math.min(12 * scale, categoryWidth * .34)),
            label: {
                show: showValue,
                position: 'top',
                color: '#e5ecfa',
                fontSize: Math.min(13 * scale, Math.max(1, categoryWidth / (longestValue * .65))),
                distance: 3 * scale
            },
            showBackground: true,
            backgroundStyle: { color: 'rgba(148, 162, 175, .24)' },
            itemStyle: {
                color: new graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: '#69d0ef' },
                    { offset: 1, color: '#315b70' }
                ])
            }
        }]
    };
};
