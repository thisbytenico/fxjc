<template>
    <section class="board-panel" :class="{ 'board-panel--expanded': expanded }" :aria-label="title">
        <h2 class="board-panel__title">{{ title }}</h2>
        <button class="panel-expand" type="button" :title="expanded ? '还原' : '放大'"
            :aria-label="`${expanded ? '还原' : '放大'}${title}`" :aria-expanded="expanded"
            @click="$emit('toggle')"></button>
        <slot />
    </section>
</template>

<script setup>
defineProps({
    title: { type: String, required: true },
    expanded: Boolean
});
defineEmits(['toggle']);
</script>
