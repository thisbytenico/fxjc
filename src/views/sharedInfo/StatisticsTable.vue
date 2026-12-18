<template>
    <div class="data-table-wrap" :aria-busy="query && loading">
        <table class="data-table" :class="{ 'data-table--query': query }">
            <colgroup v-if="query">
                <col class="data-table__sequence"><col class="data-table__province"><col><col>
            </colgroup>
            <thead>
                <tr>
                    <th rowspan="2" scope="col">序号</th>
                    <th rowspan="2" scope="col">{{ query ? '省份' : '省级平台' }}</th>
                    <th v-for="group in groups" :key="group.title" colspan="2" scope="colgroup">{{ group.title }}</th>
                </tr>
                <tr>
                    <template v-for="group in groups" :key="group.title">
                        <th scope="col">主体共享条数</th><th scope="col">业务共享条数</th>
                    </template>
                </tr>
            </thead>
            <tbody>
                <tr v-for="{ row, sequence } in indexedRows" :key="row.code"
                    v-show="!parentCodes.has(row.parentCode) || !collapsed.has(row.parentCode)">
                    <td>{{ sequence }}</td>
                    <td>
                        <button v-if="parentCodes.has(row.code)" class="data-table__group" type="button"
                            :aria-expanded="!collapsed.has(row.code)" @click="toggle(row.code)">
                            {{ row.name }}<i aria-hidden="true"></i>
                        </button>
                        <span v-else>{{ row.name }}</span>
                    </td>
                    <td v-for="field in fields" :key="field">{{ row[field] ?? (yearFields.includes(field) ? '—' : '') }}</td>
                </tr>
                <tr v-if="query && !rows.length">
                    <td colspan="4">
                        <span role="status">{{ loading ? '正在加载共享数据' : message }}</span>
                        <button v-if="failed" class="query-retry" type="button" @click="$emit('retry')">重试</button>
                    </td>
                </tr>
            </tbody>
            <tfoot v-if="!query || rows.length">
                <tr>
                    <td>合计</td><td></td>
                    <td v-for="field in fields" :key="field">{{ totals[field] ?? '—' }}</td>
                </tr>
            </tfoot>
        </table>
    </div>
</template>

<script setup>
import { computed, reactive } from 'vue';

const props = defineProps({
    rows: { type: Array, required: true },
    query: Boolean,
    rangeLabel: { type: String, default: '' },
    loading: Boolean,
    message: { type: String, default: '' },
    failed: Boolean
});
defineEmits(['retry']);

const collapsed = reactive(new Set());
const yearFields = ['subjectYear', 'businessYear'];
const groups = computed(() => [
    props.query
        ? { title: props.rangeLabel || '共享日期', fields: ['rangeSubject', 'rangeBusiness'] }
        : { title: '累计共享数据', fields: ['totalSubject', 'totalBusiness'] },
    ...(!props.query ? [
        { title: '30天内共享数据', fields: ['subject30', 'business30'] },
        { title: '90天内共享数据', fields: ['subject90', 'business90'] },
        { title: '本年度共享数据', fields: yearFields }
    ] : [])
]);
const fields = computed(() => groups.value.flatMap(group => group.fields));
const parentCodes = computed(() => {
    const codes = new Set(props.rows.map(row => row.code));
    return new Set(props.rows.map(row => row.parentCode).filter(code => code && codes.has(code)));
});
const indexedRows = computed(() => {
    let sequence = 0;
    return props.rows.map(row => ({
        row, sequence: parentCodes.value.has(row.parentCode) ? '' : String(++sequence).padStart(2, '0')
    }));
});
const totals = computed(() => {
    // 省级汇总行已包含下属行业，合计只取省级汇总行。
    const provinces = props.rows.filter(row => !parentCodes.value.has(row.parentCode));
    return Object.fromEntries(fields.value.map(field => [
        field, yearFields.includes(field) && provinces.some(row => row[field] == null)
            ? null
            : provinces.reduce((sum, row) => sum + Number(row[field] || 0), 0)
    ]));
});

function toggle(code) {
    if (collapsed.has(code)) collapsed.delete(code);
    else collapsed.add(code);
}
</script>
