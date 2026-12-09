import { graphic } from 'echarts';
import { axisColor, fontFamily, gridColor, tooltip, xAxis, yAxis } from '@/components/Business/chartOptions';

export const registrationColors = ['#08cc68', '#fff96a', '#2eabe9'];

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
