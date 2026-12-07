import { graphic } from 'echarts';

export const registrationColors = ['#08cc68', '#fff96a', '#2eabe9'];
const fontFamily = 'Arial, "Microsoft YaHei", "PingFang SC", sans-serif';
const gridColor = 'rgba(143, 166, 197, .21)';
const axisColor = '#aab9c9';
const formatCount = new Intl.NumberFormat('zh-CN');

const tooltip = {
    backgroundColor: 'rgba(4, 19, 44, .96)',
    borderColor: '#4199cb',
    textStyle: { color: '#f1f7ff' },
    valueFormatter: value => formatCount.format(value)
};

const xAxis = (data, fontSize, options = {}) => ({
    type: 'category',
    data: data.map(item => item.name),
    axisTick: { show: false },
    axisLine: { lineStyle: { color: 'rgba(154, 175, 195, .45)' } },
    axisLabel: { interval: 0, color: '#e5ecfa', fontSize, ...options }
});

const yAxis = (fontSize, options = {}) => ({
    type: 'value',
    axisLabel: { color: axisColor, fontSize },
    axisLine: { show: false },
    splitLine: { lineStyle: { color: gridColor } },
    ...options
});

export const industryOption = (data, scale) => ({
    textStyle: { fontFamily },
    tooltip: { ...tooltip, trigger: 'item' },
    grid: { left: 22 * scale, right: '8%', top: 22 * scale, bottom: 10 * scale, containLabel: true },
    xAxis: xAxis(data, 15 * scale),
    yAxis: yAxis(12 * scale, {
        axisLine: { show: true, lineStyle: { color: gridColor } },
        axisLabel: {
            margin: 3 * scale,
            color: axisColor,
            fontSize: 12 * scale,
            formatter: value => value >= 10000 ? `${value / 10000}万` : value
        },
        splitLine: { show: false }
    }),
    series: [{
        type: 'bar',
        data,
        barWidth: 20 * scale,
        itemStyle: {
            color: new graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#64e6fa' },
                { offset: .28, color: '#3285b7' },
                { offset: 1, color: '#19478e' }
            ]),
            borderRadius: [10 * scale, 10 * scale, 0, 0]
        },
        label: { show: true, position: 'top', color: '#5ce4fa', fontSize: 13 * scale, distance: 3 * scale }
    }]
});

export const registrationTypeOption = data => ({
    color: registrationColors,
    textStyle: { fontFamily },
    tooltip: { ...tooltip, trigger: 'item' },
    series: [{
        type: 'pie',
        radius: '88%',
        startAngle: 327,
        data,
        stillShowZeroSum: false,
        label: { show: false },
        emptyCircleStyle: { color: 'rgba(54, 105, 149, .35)' }
    }]
});

export const trendOption = (data, scale) => {
    const peak = Math.max(...data.map(item => item.value));
    return {
        textStyle: { fontFamily },
        tooltip: { ...tooltip, trigger: 'axis' },
        grid: { left: 5 * scale, right: 17 * scale, top: 12 * scale, bottom: 8 * scale, containLabel: true },
        xAxis: {
            ...xAxis(data, 13 * scale, { hideOverlap: true }),
            boundaryGap: false
        },
        yAxis: yAxis(11 * scale, {
            min: 0,
            max: ({ max }) => {
                const step = Math.max(1, 5 * 10 ** Math.floor(Math.log10(max / 10)));
                return max > 0 ? Math.ceil(max * 1.6 / step) * step : 5;
            },
            axisLine: { show: true, lineStyle: { color: gridColor } }
        }),
        series: [{
            type: 'line',
            data,
            showAllSymbol: true,
            symbol: value => value === peak ? 'circle' : 'none',
            symbolSize: 10 * scale,
            lineStyle: { width: 2, color: '#40abc4' },
            itemStyle: { color: '#0c2d46', borderColor: '#15e1c0', borderWidth: 2 },
            areaStyle: {
                color: new graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: 'rgba(43, 141, 169, .37)' },
                    { offset: 1, color: 'rgba(24, 124, 177, 0)' }
                ])
            }
        }]
    };
};

export const rankingOption = (data, width, scale) => {
    const categoryWidth = (width - 42 * scale) / Math.max(data.length, 1);
    const fontSize = Math.min(20 * scale, Math.max(9, categoryWidth * .55));
    const longestName = Math.min(10, Math.max(0, ...data.map(item => item.name.length)));
    return {
        textStyle: { fontFamily },
        tooltip: { ...tooltip, trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: {
            left: 42 * scale,
            right: 0,
            top: 12 * scale,
            bottom: Math.ceil(longestName * fontSize * .78 + 16 * scale)
        },
        xAxis: xAxis(data, fontSize, {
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
