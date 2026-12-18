<template>
    <header class="dashboard-header">
        <h1>国家农产品质量安全追溯管理信息平台—分析决策</h1>
        <nav aria-label="分析决策导航">
            <RouterLink class="nav-item" active-class="is-active" :to="{ name: 'subjectInfo', query }">主体信息</RouterLink>
            <RouterLink class="nav-item" active-class="is-active" :to="{ name: 'businessInfo', query }">业务信息</RouterLink>
            <RouterLink class="nav-item" active-class="is-active" :to="{ name: 'sharedInfo', query }">共享信息</RouterLink>
        </nav>
        <FullscreenButton class="screen-expand" :target="target" :label="label" />
    </header>
</template>

<script setup>
import { computed } from 'vue';
import FullscreenButton from './FullscreenButton.vue';
import { isMockEnabled } from '@/router';

const query = computed(() => isMockEnabled() ? { mock: '1' } : {});

defineProps({
    target: { type: Object, default: null },
    label: { type: String, required: true }
});
</script>

<style scoped>
.dashboard-header {
    position: relative;
    display: flex;
    flex: 0 0 var(--dashboard-header-height, min(6.71875vw, 11.94444vh));
    align-items: flex-start;
    justify-content: space-between;
    box-sizing: border-box;
    padding-left: 2.08vw;
    padding-right: 13.75vw;
    background: url('@/assets/images/v2/bg-bti.png') center top / 100% min(6.71875vw, 11.94444vh) no-repeat;
}

.dashboard-header h1 {
    margin: min(.99vw, 1.8vh) 0 0;
    color: #ecf2ff;
    font-size: clamp(22px, min(2.08333vw, 4vh), 44px);
    line-height: 1.25;
    letter-spacing: 0;
    text-shadow: 0 1px 6px rgba(146, 179, 255, .35);
    white-space: nowrap;
}

.dashboard-header nav {
    display: flex;
    flex: 0 0 auto;
    gap: .65em;
    margin-top: min(1.6667vw, 3vh);
}

.nav-item {
    display: grid;
    box-sizing: border-box;
    width: 6.95em;
    height: 2.3em;
    place-items: center;
    padding: 0;
    border: 0;
    color: #c5d4f0;
    background: transparent url('@/assets/images/v2/nav@2x.png') center / 100% 100% no-repeat;
    font: inherit;
    font-size: 1.25em;
    font-weight: 700;
    white-space: nowrap;
}

.nav-item:hover,
.nav-item.is-active {
    color: #fff;
    background-image: url('@/assets/images/v2/nav_hover@2x.png');
}

.nav-item:focus-visible { outline: 1px solid #82efff; }

.screen-expand {
    --fullscreen-icon-size: 28px;
    top: max(6px, calc(min(2.65625vw, 4.72222vh) - 14px));
    right: clamp(12px, 1.04vw, 20px);
}

@media (max-width: 1199px) {
    .dashboard-header { padding-right: max(48px, 4vw); }
    .dashboard-header h1 { font-size: clamp(16px, 2.5vw, 24px); }
    .dashboard-header nav { gap: .3em; }
    .nav-item { width: 5.6em; }
}

@media (max-width: 760px) {
    .dashboard-header { flex: none; flex-wrap: wrap; gap: .5em; padding-bottom: 1em; }
    .dashboard-header h1 { white-space: normal; }
    .dashboard-header nav { margin-top: 0; }
}
</style>
