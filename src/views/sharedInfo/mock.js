import dayjs from 'dayjs';
import { PLATFORM_CATALOG } from './platforms';

// 与 zszw/webapp/qry/allScreen/sharedBoard.js 使用相同的模拟数据。
const mockStatistics = [
  { code: "BJ", name: "北京", totalSubject: 200, totalBusiness: 600, subject30: 99, business30: 80, subject90: 188, business90: 188, subjectYear: 2000, businessYear: 2000, mockSharedOn: 1 },
  { code: "TJ", name: "天津", totalSubject: 500, totalBusiness: 300, subject30: 100, business30: 120, subject90: 310, business90: 310, subjectYear: 1000, businessYear: 1000, mockSharedOn: 1 },
  { code: "TJ-ZZ", parentCode: "TJ", name: "天津", totalSubject: 100, totalBusiness: 450, subject30: 100, business30: 100, subject90: 100, business90: 100, subjectYear: 4000, businessYear: 4000, mockSharedOn: 15 },
  { code: "TJ-YY", parentCode: "TJ", name: "天津渔业", totalSubject: 200, totalBusiness: 650, subject30: 300, business30: 100, subject90: 400, business90: 400, subjectYear: 2000, businessYear: 2000, mockSharedOn: 15 }
];

function mockPlatforms() {
  const lastUpdateTimes = {
    normal: "2026-11-30 10:11:00",
    warning: "2026-06-01 10:11:00",
    danger: "2026-03-20 10:11:00"
  };
  return PLATFORM_CATALOG.map(function (entry) {
    const name = entry[0];
    const offline = name === "安徽" || name === "青海";
    const shareStatus = offline ? "danger" : (name === "江苏" ? "warning" : "normal");
    return {
      code: name,
      name: name,
      linkStatus: offline ? "offline" : "online",
      shareStatus: shareStatus,
      lastUpdateTime: lastUpdateTimes[shareStatus],
      diagnostic: offline ? "网络连接超时，请检查省级平台网关与交换节点。" : "网络时延正常，数据交换服务运行稳定。"
    };
  });
}

function mockActivities(names, businessIndexes, printIndexes, time) {
  return names.map(function (name, index) {
    return {
      platformName: name,
      content: businessIndexes.indexOf(index) !== -1 ? "增加了一条业务信息" :
        (printIndexes.indexOf(index) !== -1 ? "增加了一条追溯标识打印记录" : "增加了一条主体注册信息"),
      time: time
    };
  });
}

function mockChartRows(names, values) {
  return names.map(function (name, index) {
    // 参考图中两组柱形的高度相同。
    return { name: name, totalSubject: values[index], totalBusiness: values[index] };
  });
}

export function getMockDashboard() {
  return {
    platforms: mockPlatforms(),
    activities: mockActivities([
      "北京", "四川", "甘肃", "海南", "西藏", "黑龙江", "湖南", "江西",
      "天津种植", "天津渔业", "广西", "湖北", "吉林种植", "吉林畜牧", "上海"
    ], [1, 9], [3, 11], "2026-11-30 10:11").concat(mockActivities([
      "天津种植", "天津渔业", "河北", "山西", "内蒙古", "辽宁", "浙江", "福建种植",
      "福建渔业", "山东种植", "河南", "广东", "重庆", "陕西", "新疆"
    ], [0, 6, 10, 13], [2, 8, 12], "2026-11-30 10:10")),
    chartRows: mockChartRows([
      "北京", "上海", "河北", "山西", "辽宁", "吉林", "黑龙江", "江西", "浙江", "安徽",
      "福建", "山西", "内蒙古", "广西", "青海", "山东", "河南", "湖北", "湖南", "重庆", "天津"
    ], [
      230, 325, 115, 190, 230, 390, 115, 260, 230, 325, 115, 190, 230, 390, 115, 260, 190, 230, 390, 115, 260
    ]),
    expandedChartRows: mockChartRows([
      "北京", "天津种植", "天津畜牧", "河北", "山西", "内蒙古", "辽宁", "吉林种植", "吉林畜牧", "黑龙江", "上海",
      "江苏", "浙江", "安徽", "福建种植", "福建渔业", "江西", "山东种植", "山东畜牧", "河南", "湖南", "广东",
      "广西", "海南", "重庆", "四川", "贵州", "西藏", "陕西", "甘肃", "青海", "宁夏", "新疆"
    ], [
      230, 325, 115, 190, 230, 390, 115, 260, 230, 325, 115,
      190, 230, 390, 115, 260, 190, 230, 390, 115, 260, 325,
      115, 190, 230, 390, 115, 260, 190, 230, 390, 115, 260
    ]),
    statistics: mockStatistics
  };
}

export function getMockStatistics(range) {
  if (!range) return mockStatistics;
  const month = dayjs().startOf('month');
  return mockStatistics.filter(item => {
    const date = month.date(item.mockSharedOn).format('YYYY-MM-DD');
    return date >= range.startDate && date <= range.endDate;
  });
}
