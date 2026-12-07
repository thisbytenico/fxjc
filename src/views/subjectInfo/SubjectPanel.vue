<template>
    <section ref="panel" class="subject-panel" :aria-label="title">
        <h2>{{ title }}</h2>
        <button
            v-if="fullscreenSupported"
            type="button"
            class="panel-expand"
            :aria-label="fullscreen ? `退出${title}全屏` : `全屏查看${title}`"
            :title="fullscreen ? '退出全屏' : '全屏查看'"
            @click="toggleFullscreen"
        ><ElIcon><FullScreen /></ElIcon></button>
        <slot />
    </section>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { FullScreen } from '@element-plus/icons-vue';

defineProps({ title: { type: String, required: true } });

const panel = ref(null);
const fullscreen = ref(false);
const fullscreenSupported = document.fullscreenEnabled;
const updateFullscreen = () => {
    fullscreen.value = document.fullscreenElement === panel.value;
};
const toggleFullscreen = async () => {
    try {
        if (fullscreen.value) await document.exitFullscreen();
        else await panel.value.requestFullscreen();
    } catch {
        updateFullscreen();
    }
};

onMounted(() => document.addEventListener('fullscreenchange', updateFullscreen));
onBeforeUnmount(() => document.removeEventListener('fullscreenchange', updateFullscreen));
</script>

<style scoped>
.subject-panel {
    position: relative;
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    border: 1px solid rgba(37, 119, 190, .51);
    background-color: rgba(3, 16, 46, .56);
    box-shadow: inset 0 0 1em rgba(11, 62, 133, .22);
}

.subject-panel::before {
    --corner: #84efff;
    --corner-x: .85em;
    --corner-y: .65em;
    content: '';
    position: absolute;
    z-index: 2;
    inset: -1px;
    background:
        linear-gradient(90deg, var(--corner), transparent) top left / var(--corner-x) 2px,
        linear-gradient(270deg, var(--corner), transparent) top right / var(--corner-x) 2px,
        linear-gradient(90deg, var(--corner), transparent) bottom left / var(--corner-x) 2px,
        linear-gradient(270deg, var(--corner), transparent) bottom right / var(--corner-x) 2px,
        linear-gradient(var(--corner), transparent) top left / 2px var(--corner-y),
        linear-gradient(var(--corner), transparent) top right / 2px var(--corner-y),
        linear-gradient(0deg, var(--corner), transparent) bottom left / 2px var(--corner-y),
        linear-gradient(0deg, var(--corner), transparent) bottom right / 2px var(--corner-y);
    background-repeat: no-repeat;
    pointer-events: none;
}

h2 {
    position: absolute;
    z-index: 4;
    top: 0;
    left: 50%;
    min-width: 8.1em;
    box-sizing: border-box;
    margin: 0;
    padding: .25em .55em .3em;
    border: 1px solid #19468b;
    color: #f5f8ff;
    background: #16468f;
    font-size: 1.375em;
    line-height: 1.08;
    text-align: center;
    white-space: nowrap;
    transform: translate(-50%, -50%);
}

.panel-expand {
    position: absolute;
    z-index: 5;
    top: .35em;
    right: .4em;
    display: grid;
    width: 1.4em;
    height: 1.4em;
    place-items: center;
    padding: 0;
    border: 0;
    color: #0ca4ef;
    background: transparent;
    font: inherit;
    font-size: 1.2em;
    cursor: pointer;
}

.panel-expand:hover { color: #82efff; }
.panel-expand:focus-visible { outline: 1px solid #82efff; }

.subject-panel:fullscreen {
    padding-top: 2em;
    background: #061630 url('@/assets/images/v2/bg.png') center / 100% 100% no-repeat;
}

.subject-panel:fullscreen h2 { top: 1em; transform: translateX(-50%); }
</style>
