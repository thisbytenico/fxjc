<template>
    <div class="dashboard-map">
        <RegionDrilldownMap
            v-if="national"
            :data="national.map.values"
            :current-data="dashboard?.map.values"
            :load-region-data="loadRegionData"
            :resolve-region-code="resolveRegionCode"
            max-level="city"
            :colors="mapColors"
            :appearance="mapAppearance"
            :show-pedestal="false"
            :value-label="valueLabel"
            :value-unit="valueUnit"
            :aria-label="ariaLabel"
            breadcrumb-label="当前位置"
            @route-change="$emit('route-change', $event)"
        />
        <div v-if="mapLegend.length" class="map-legend" :aria-label="`${valueLabel}色阶`">
            <div class="map-legend-ramp" :style="{ background: mapGradient }"></div>
            <span v-for="tick in mapLegend" :key="tick.position" class="map-legend-tick" :style="{ top: `${tick.position}%` }">
                {{ formatNumber(tick.value) }}
            </span>
        </div>
        <div v-if="!dashboard" class="dashboard-status">
            <p :role="errorMessage ? 'alert' : 'status'">{{ errorMessage || loadingMessage }}</p>
            <button v-if="errorMessage && !national" type="button" @click="$emit('retry')">重试</button>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import RegionDrilldownMap from './RegionDrilldownMap.vue';
import { formatNumber } from './dashboard';

const props = defineProps({
    national: { type: Object, default: null },
    dashboard: { type: Object, default: null },
    loadRegionData: { type: Function, required: true },
    resolveRegionCode: { type: Function, default: null },
    errorMessage: { type: String, default: '' },
    loadingMessage: { type: String, required: true },
    appearance: { type: Object, default: () => ({}) },
    valueLabel: { type: String, default: '主体数' },
    valueUnit: { type: String, default: '家' },
    ariaLabel: { type: String, default: '全国主体分布地图，点击行政区可下钻' }
});

defineEmits(['route-change', 'retry']);

const mapColors = ['#d7f6ff', '#a9ddff', '#6bb7ff', '#4ca4ff', '#3589f0'];
const mapGradient = `linear-gradient(to top, ${mapColors.join(', ')})`;
const countryLabels = {
    新疆: '新疆维吾尔自治区',
    内蒙古: '内蒙古自治区',
    河北: '河\n北',
    山西: '山\n西',
    陕西: '陕\n西',
    甘肃: '甘\n肃',
    江苏: '江\n苏',
    安徽: '安\n徽',
    南海诸岛: ''
};
const defaultAppearance = {
    countryZoom: 1,
    countryCenter: [104.3, 35.8],
    countryBoundingCoords: [[73.5, 53.56], [135.1, 18]],
    countryLayoutCenter: ['53%', '51%'],
    countryLayoutSize: (width, height) => Math.min(width * .71, height * 1.213),
    countryAspectScale: .75,
    countryFontSize: (width, height) => Math.max(8, Math.min(14, width / 76, height / 39)),
    countryLabelFormatter: ({ name }) => countryLabels[name] ?? name,
    borderColor: '#1674d9',
    borderWidth: .75,
    labelStyle: { color: '#061320', fontWeight: 'bold', textBorderColor: '#bce2fa', textBorderWidth: 1, textShadowBlur: 0 },
    southChinaSeaInsetStyle: { areaColor: '#e4efff', borderColor: '#afd7ff', borderWidth: .35 }
};

const mapAppearance = computed(() => ({ ...defaultAppearance, ...props.appearance }));
const mapLegend = computed(() => {
    const values = props.dashboard?.map.values ?? [];
    const max = values.reduce((highest, item) => Math.max(highest, item.value), 0);
    if (!max) return [];
    return [0, 20, 40, 100].map(position => ({
        position,
        value: Math.round(max * (1 - position / 100))
    })).filter((tick, index, ticks) => index === 0 || tick.value !== ticks[index - 1].value);
});
</script>

<style scoped>
.dashboard-map {
    position: relative;
    display: flex;
    flex: 1 1 0;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
}

.dashboard-map :deep(.map-location) {
    top: var(--dashboard-map-location-top, .85em);
    left: 1.3em;
    flex-wrap: wrap;
    max-width: calc(100% - 5em);
    min-height: 0;
    gap: .25em;
    color: #fff;
    font-size: 1.17em;
    font-weight: 700;
}

.map-legend {
    position: absolute;
    z-index: 2;
    top: var(--dashboard-map-legend-top, 34%);
    right: 10.6%;
    bottom: var(--dashboard-map-legend-bottom, 28%);
    width: .95em;
    pointer-events: none;
}

.map-legend-ramp {
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    border: 1px solid #d6edff;
}

.map-legend-tick {
    position: absolute;
    left: 100%;
    display: flex;
    align-items: center;
    gap: .15em;
    color: #fff;
    font: .875em/1 "Times New Roman", serif;
    white-space: nowrap;
    transform: translateY(-50%);
}

.map-legend-tick::before { content: ''; width: .55em; height: 1px; background: #d6edff; }

.dashboard-status {
    position: absolute;
    inset: 0;
    z-index: 3;
    background: rgba(4, 19, 44, .85);
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: .75em;
    padding: 2em;
    color: #d4e9fb;
    text-align: center;
}

.dashboard-status p { margin: 0; }
.dashboard-status button {
    padding: .3em 1em;
    border: 1px solid #449ad5;
    color: #fff;
    background: #174b85;
    font: inherit;
    cursor: pointer;
}
</style>
