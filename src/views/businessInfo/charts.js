import { graphic } from 'echarts';
import { axisColor, fontFamily, gridColor, tooltip, xAxis, yAxis } from '@/components/Business/chartOptions';

const regionShortNames = {
    阿坝藏族羌族自治州: '阿坝州',
    甘孜藏族自治州: '甘孜州',
    凉山彝族自治州: '凉山州'
};

export const formatRankingRegion = name => {
    if (name.length <= 4) return name;
    return regionShortNames[name] ?? name.slice(0, 3) + '…';
};

const industryColors = ['#0fd389', '#ffa252', '#0ca9db'];
export const industryLegendColors = [industryColors[0], '#fff96a', industryColors[2]];
const productPalette = {
    yellow: { highlight: '#fff467', middle: '#d8b839', base: '#816023' },
    blue: { highlight: '#66e9ff', middle: '#2f86bb', base: '#1a418c' }
};

export const industryPieOption = (items, scale, size) => ({
    color: industryColors,
    textStyle: { fontFamily },
    tooltip: { ...tooltip, trigger: 'item' },
    series: [{
        type: 'pie',
        radius: Math.min(Math.round(55 * scale), Math.floor(size * .48)),
        startAngle: 249,
        clockwise: false,
        label: { show: false },
        stillShowZeroSum: false,
        emptyCircleStyle: { color: 'rgba(54, 105, 149, .35)' },
        data: items.map((item, index) => ({
            ...item,
            itemStyle: { color: industryColors[index % industryColors.length] }
        }))
    }]
});

export const productOption = (items, scale, palette) => {
    const { highlight, middle, base } = productPalette[palette];
    return {
        textStyle: { fontFamily },
        tooltip: { ...tooltip, trigger: 'item' },
        grid: { left: 33 * scale, right: 32 * scale, top: 20 * scale, bottom: 1, containLabel: true },
        xAxis: {
            ...xAxis(items, 15 * scale, { hideOverlap: true }),
            splitLine: { show: true, lineStyle: { color: 'rgba(143, 166, 197, .14)' } }
        },
        yAxis: yAxis(12 * scale, {
            min: 0,
            splitNumber: 7,
            minInterval: 1,
            axisLine: { show: true, lineStyle: { color: gridColor } },
            splitLine: { show: false }
        }),
        series: [{
            type: 'bar',
            data: items,
            barMaxWidth: 20 * scale,
            itemStyle: {
                color: new graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: highlight },
                    { offset: .31, color: middle },
                    { offset: 1, color: base }
                ]),
                borderRadius: [10 * scale, 10 * scale, 0, 0]
            },
            label: { show: true, position: 'top', distance: 3 * scale, color: highlight, fontSize: 13 * scale },
            labelLayout: { hideOverlap: true }
        }]
    };
};

export const printRankingOption = (items, scale, base, highlight) => ({
    textStyle: { fontFamily },
    tooltip: { ...tooltip, trigger: 'item' },
    grid: { left: 8 * scale, right: 17 * scale, top: 2 * scale, bottom: 0, containLabel: true },
    xAxis: yAxis(11 * scale, {
        min: 0,
        minInterval: 1,
        splitNumber: 4,
        axisLabel: { color: axisColor, fontSize: 11 * scale, hideOverlap: true, formatter: value => String(value) }
    }),
    yAxis: {
        ...xAxis(items, 15 * scale, { width: 140 * scale, overflow: 'truncate', hideOverlap: true }),
        inverse: true
    },
    series: [{
        type: 'bar',
        data: items,
        barMaxWidth: 16 * scale,
        itemStyle: {
            color: new graphic.LinearGradient(0, 0, 1, 0, [
                { offset: 0, color: base },
                { offset: 1, color: highlight }
            ]),
            borderRadius: [0, 8 * scale, 8 * scale, 0]
        },
        label: { show: true, position: 'insideRight', color: '#021625', fontSize: 11 * scale },
        labelLayout: { hideOverlap: true }
    }]
});
