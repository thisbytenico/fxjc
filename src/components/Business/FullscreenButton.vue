<template>
    <button
        v-if="fullscreenSupported"
        type="button"
        class="fullscreen-button"
        :class="{ 'is-fullscreen': fullscreen }"
        :aria-label="fullscreen ? `退出${label}全屏` : `全屏查看${label}`"
        :title="fullscreen ? '退出全屏' : '全屏查看'"
        @click="toggleFullscreen"
    ></button>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, shallowRef } from 'vue';

const props = defineProps({
    target: { type: Object, default: null },
    label: { type: String, required: true }
});

const fullscreenSupported = document.fullscreenEnabled;
const fullscreenElement = shallowRef(document.fullscreenElement);
const fullscreen = computed(() => props.target != null && fullscreenElement.value === props.target);

const syncFullscreen = () => {
    fullscreenElement.value = document.fullscreenElement;
};

const toggleFullscreen = async () => {
    if (!props.target) return;
    try {
        if (document.fullscreenElement === props.target) await document.exitFullscreen();
        else await props.target.requestFullscreen();
    } catch {
        syncFullscreen();
    }
};

onMounted(() => document.addEventListener('fullscreenchange', syncFullscreen));
onBeforeUnmount(() => document.removeEventListener('fullscreenchange', syncFullscreen));
</script>

<style scoped>
.fullscreen-button {
    --icon: url('@/assets/images/v2/icon/icon-fd.png');
    --hover-icon: url('@/assets/images/v2/icon/icon-fd_hover.png');
    position: absolute;
    z-index: 5;
    width: var(--fullscreen-icon-size, 18px);
    height: var(--fullscreen-icon-size, 18px);
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
}

.fullscreen-button.is-fullscreen {
    --icon: url('@/assets/images/v2/icon/icon-sx.png');
    --hover-icon: url('@/assets/images/v2/icon/icon-sx_hover.png');
}

.fullscreen-button::before,
.fullscreen-button::after {
    position: absolute;
    inset: 0;
    content: '';
    background: var(--icon) center / contain no-repeat;
}

.fullscreen-button::after { background-image: var(--hover-icon); opacity: 0; }
.fullscreen-button:is(:hover, :focus-visible)::before { opacity: 0; }
.fullscreen-button:is(:hover, :focus-visible)::after { opacity: 1; }
.fullscreen-button:focus-visible { outline: 1px solid #82efff; outline-offset: 2px; }
</style>
